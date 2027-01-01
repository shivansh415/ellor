import { coarseFirst, FrameStrip } from './frame-strip';
import { gsap, loadImage } from './gsap';

const DIR = '/hero/v3';
/** The scroll counts in 120 steps; the clip itself has 193 frames. */
export const LAST_FRAME = 119;
const COUNT = 193;
/** The first frames also have a cut-out of everything standing in front of the sky. */
const CUTOUTS = 73;
/** Which frame of the clip stands at each fortieth of the scroll, so that the camera keeps an even pace (hero-src/build_v3.py). */
const PACE = [0, 7.08, 13.76, 20.08, 26.15, 31.83, 37.23, 42.4, 47.43, 52.31, 57, 61.58, 66.07, 70.52, 74.92, 79.2, 83.36, 87.38, 91.27, 95.1, 98.85, 102.53, 106.23, 109.95, 113.71, 117.54, 121.46, 125.38, 129.31, 133.31, 137.38, 141.55, 145.9, 150.31, 154.89, 159.77, 165.08, 171.02, 177.38, 184.32, 192];
const STEPS = PACE.length - 1;

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const toClip = (step: number) => {
  const p = clamp(step / LAST_FRAME) * STEPS;
  const i = Math.min(STEPS - 1, Math.floor(p));
  return PACE[i] + (PACE[i + 1] - PACE[i]) * (p - i);
};
const fromClip = (frame: number) => {
  let i = 0;
  while (i < STEPS - 1 && PACE[i + 1] < frame) i++;
  return ((i + (frame - PACE[i]) / (PACE[i + 1] - PACE[i])) / STEPS) * LAST_FRAME;
};

/** Upright screens get their own framing of the same walk. */
export type Framing = 'w' | 'm';
export const still = (at: 'start' | 'end', framing: Framing) => `${DIR}/${at}-${framing}.webp`;
export const ATLAS = `${DIR}/atlas.webp`;
const names = (dir: string, count: number) => Array.from({ length: count }, (_, i) => `${DIR}/${dir}/${String(i + 1).padStart(3, '0')}.webp`);

/** The walk from the terrace into the living room, drawn on a canvas and played by the scroll. */
export class HeroFilm {
  /** Playhead, 0 to LAST_FRAME. Tween this, then call `invalidate()`. */
  readonly state = { frame: 0, zoom: 1, x: 0, y: 0 };
  /** the step the picture on screen belongs to, a moment behind the playhead */
  at = 0;
  private frames?: FrameStrip;
  private cutouts?: FrameStrip;
  private first: HTMLImageElement | null = null;
  private last: HTMLImageElement | null = null;
  private framing?: Framing;
  private dirty = true;
  /** called whenever the picture changes, so layers on top can follow it */
  onDraw?: () => void;
  private stopped = false;
  private observer: ResizeObserver;

  constructor(private canvas: HTMLCanvasElement) {
    this.observer = new ResizeObserver(this.invalidate);
    this.observer.observe(canvas);
    gsap.ticker.add(this.draw);
  }

  invalidate = () => {
    this.dirty = true;
  };

  /** Where a picture of this shape lands on a screen of W x H: fills it, with a little room to drift. */
  cover(w: number, h: number, W: number, H: number) {
    const { zoom, x, y } = this.state;
    const k = Math.max(W / w, H / h) * zoom;
    const spare = (zoom - 1) / 2;
    return { x: (W - w * k) / 2 + x * W * spare, y: (H - h * k) / 2 + y * H * spare, w: w * k, h: h * k };
  }

  /** Everything in front of the sky at the current frame, or null once the skyline has been left behind. */
  get cutout() {
    if (!this.cutouts || (this.frames?.shown ?? 0) >= CUTOUTS) return null;
    return this.cutouts.now()?.[0] ?? null;
  }

  /** Loads one framing. `first` is the opening picture; `ready` resolves when the walk can be scrolled. */
  use(framing: Framing) {
    this.framing = framing;
    this.frames?.destroy();
    this.cutouts?.destroy();
    const frames = (this.frames = new FrameStrip(names(framing, COUNT)));
    const cutouts = (this.cutouts = new FrameStrip(names(`${framing}-sky`, CUTOUTS), false));
    const start = toClip(this.state.frame);
    frames.seek(start, true);
    cutouts.seek(Math.min(CUTOUTS - 1, start), true);
    const current = () => !this.stopped && this.framing === framing;

    const first = loadImage(still('start', framing)).then((img) => {
      if (current()) { this.first = img; this.invalidate(); }
      return img;
    });
    loadImage(still('end', framing)).then((img) => {
      if (current()) { this.last = img; this.invalidate(); }
    });
    // the opening needs a rough pass over the walk and the first skyline; the rest arrives while it plays
    const ready = Promise.all([frames.load(coarseFirst(COUNT), Math.ceil(COUNT / 8)), cutouts.load(coarseFirst(CUTOUTS), 5)]);
    return { first, ready };
  }

  destroy() {
    this.stopped = true;
    this.observer.disconnect();
    this.frames?.destroy();
    this.cutouts?.destroy();
    gsap.ticker.remove(this.draw);
  }

  private draw = (_time: number, delta: number) => {
    const { canvas, state, frames, cutouts } = this;
    if (!frames || !cutouts) return;
    const ms = Math.min(delta, 50);
    frames.seek(toClip(state.frame));
    if (frames.tick(ms)) this.dirty = true;
    // the mask is not smoothed on its own: it belongs to the frame on screen
    cutouts.seek(Math.min(CUTOUTS - 1, frames.shown), true);
    if (cutouts.tick(0) && frames.shown < CUTOUTS) this.dirty = true;
    if (!this.dirty) return;
    this.dirty = false;
    this.at = fromClip(frames.shown);
    this.onDraw?.();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = Math.round(canvas.clientWidth * dpr);
    const H = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const g = canvas.getContext('2d', { alpha: false });
    if (!g) return;
    const put = (img: HTMLImageElement | ImageBitmap | null, alpha: number) => {
      if (!img || alpha <= 0) return;
      const at = this.cover(img.width, img.height, W, H);
      g.globalAlpha = alpha;
      g.drawImage(img, at.x, at.y, at.w, at.h);
    };
    const now = frames.now();
    if (now) { put(now[0], 1); put(now[1], now[2]); }
    // both resting views are the full-size photographs
    put(this.first, now ? 1 - clamp(this.at) : 1);
    put(this.last, clamp(this.at - (LAST_FRAME - 1)));
  };
}
