import { gsap } from './gsap';
import type { HeroFilm } from './hero-film';
import { LETTERS, WORD } from './wordmark';

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const travel = gsap.parseEase('power2.inOut');
/** each letter starts this much after the one before it */
const LAG = 0.07;
/** where the letters stand, as a share of the picture: on the rooftops, and as far as the olive tree, which
    comes closer as the camera moves */
const ROOFTOPS = 0.512;
const treeAt = (frame: number) => 0.45 - 0.0048 * Math.min(frame, 30);

/**
 * ELLOR standing behind the Dubai skyline. `state.rise` lifts it out of the city, `state.fly` carries it
 * to its place in the header. The towers and the tree are cut out of it, so it reads as part of the view.
 */
export class SkyWord {
  readonly state = { rise: 0, fly: 0 };
  private letters = LETTERS.map((d) => new Path2D(d));
  private empty = true;

  constructor(private canvas: HTMLCanvasElement, private film: HeroFilm, private slot: SVGElement) {}

  draw = () => {
    const { canvas, film, state } = this;
    const landed = state.fly >= 1;
    this.slot.style.visibility = landed ? '' : 'hidden';
    if ((landed || state.rise <= 0) && this.empty) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    const W = Math.round(cw * dpr);
    const H = Math.round(ch * dpr);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const g = canvas.getContext('2d');
    if (!g) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);
    this.empty = landed || state.rise <= 0;
    if (this.empty) return;

    const cutout = film.cutout;
    const upright = ch > cw;
    const picture = film.cover(upright ? 640 : 1760, upright ? 1080 : 990, W, H);
    const home = this.slot.getBoundingClientRect();
    const navScale = Math.min(home.width / WORD.width, home.height / WORD.height) * dpr;
    const navX = home.left * dpr + (home.width * dpr - WORD.width * navScale) / 2;
    const navBase = home.top * dpr + (home.height * dpr - WORD.height * navScale) / 2 + (WORD.baseline - WORD.y) * navScale;

    const gutter = Math.min(68, Math.max(20, cw * 0.042)); // same as --gutter
    const left = gutter * dpr;
    const right = upright ? W - left : Math.min(W * 0.62, picture.x + picture.w * treeAt(film.at));
    // farther away than the terrace, so it drifts less
    const drift = -film.state.x * W * 0.004;
    const skyScale = (right - left) / WORD.width;
    const skyBase = picture.y + picture.h * ROOFTOPS;

    const span = 1 + LAG * (LETTERS.length - 1);
    this.letters.forEach((letter, i) => {
      const t = travel(clamp(state.fly * span - LAG * i));
      const up = clamp(state.rise * span - LAG * i);
      const k = mix(skyScale, navScale, t);
      const x = mix(left + drift, navX, t);
      const base = mix(skyBase + (1 - up) * WORD.cap * skyScale * 1.4, navBase, t);
      g.setTransform(k, 0, 0, k, x, base - WORD.baseline * k);
      // haze gathers towards the city
      const haze = g.createLinearGradient(0, WORD.y, 0, WORD.baseline);
      haze.addColorStop(0, `rgb(250 246 241 / ${mix(0.98, 1, t)})`);
      haze.addColorStop(1, `rgb(252 226 205 / ${mix(0.62, 1, t)})`);
      g.fillStyle = t < 1 ? haze : '#faf6f1';
      g.fill(letter);
    });

    if (cutout) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'destination-out';
      g.drawImage(cutout, picture.x, picture.y, picture.w, picture.h);
      g.globalCompositeOperation = 'source-over';
    }
  };

  destroy() {
    this.slot.style.visibility = '';
    this.canvas.getContext('2d')?.reset();
  }
}
