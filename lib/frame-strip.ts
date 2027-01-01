/** Frames kept decoded around the playhead: ahead of the scroll, and behind it. */
const AHEAD = 12;
const BEHIND = 5;
/** Every so many frames one stays decoded for good, so a fast flick always has something close by. */
const ANCHOR = 24;
const FETCHES = 6;
const DECODES = 4;

/**
 * A strip of pictures played by the scroll. Files are decoded off the main thread before they are needed, the
 * playhead glides, and between two frames both are shown in proportion, so the picture never steps.
 */
export class FrameStrip {
  /** where the glide has got to, in frames */
  shown = 0;
  private goal = 0;
  private rest = 0;
  private way = 1;
  private files: (Blob | undefined)[];
  private pictures = new Map<number, ImageBitmap>();
  private busy = new Set<number>();
  private stopped = false;
  private fresh = false;

  /** `ghost` false always gives one whole frame, for masks that must not be mixed. */
  constructor(private urls: string[], private ghost = true) {
    this.files = new Array(urls.length);
  }

  /** Fetches in the given order and resolves once `enough` files are here. */
  load(order: number[], enough = order.length) {
    const queue = [...order];
    let done = 0;
    return new Promise<void>((resolve) => {
      const next = async () => {
        while (queue.length && !this.stopped) {
          const i = queue.shift()!;
          try {
            const answer = await fetch(this.urls[i]);
            if (answer.ok) this.files[i] = await answer.blob();
          } catch { /* the frames on either side stand in for it */ }
          this.decode();
          if (++done === enough) resolve();
        }
      };
      for (let k = 0; k < FETCHES; k++) next();
    });
  }

  /** Moves the playhead. `jump` skips the glide. */
  seek(frame: number, jump = false) {
    if (frame !== this.goal) {
      this.way = frame > this.goal ? 1 : -1;
      this.goal = frame;
      this.rest = 0;
    }
    if (jump && frame !== this.shown) {
      this.shown = frame;
      this.decode();
    }
  }

  /** One step of the glide. True when the picture has changed. */
  tick(ms: number) {
    this.rest += ms;
    // once the scroll has stopped it settles on a whole frame, which is sharper than a mix of two
    const to = this.rest > 110 ? Math.round(this.goal) : this.goal;
    const gap = to - this.shown;
    const moved = gap !== 0;
    if (moved) this.shown = Math.abs(gap) < 0.004 ? to : this.shown + gap * (1 - Math.exp(-ms / 38));
    if (moved) this.decode();
    const changed = moved || this.fresh;
    this.fresh = false;
    return changed;
  }

  /** The one or two pictures to paint now, the second with its share. */
  now(): [ImageBitmap, ImageBitmap | null, number] | null {
    const low = Math.floor(this.shown);
    let before = -1;
    let after = -1;
    for (const i of this.pictures.keys()) {
      if (i <= low && i > before) before = i;
      if (i > low && (after < 0 || i < after)) after = i;
    }
    if (before < 0 && after < 0) return null;
    if (before < 0) return [this.pictures.get(after)!, null, 0];
    const one = this.pictures.get(before)!;
    if (after < 0) return [one, null, 0];
    const share = (this.shown - before) / (after - before);
    // frames far apart would show as a double picture, so then the nearer one stands alone
    if (!this.ghost || after - before > 2) return [share > 0.5 ? this.pictures.get(after)! : one, null, 0];
    return [one, share > 0.01 ? this.pictures.get(after)! : null, share];
  }

  /** Decodes what comes next and lets go of what has passed. */
  private decode() {
    if (this.stopped) return;
    const at = Math.round(this.shown);
    const from = at - (this.way > 0 ? BEHIND : AHEAD);
    const to = at + (this.way > 0 ? AHEAD : BEHIND);
    for (const [i, picture] of this.pictures) {
      if (i % ANCHOR && (i < from - 3 || i > to + 3)) {
        picture.close();
        this.pictures.delete(i);
      }
    }
    while (this.busy.size < DECODES) {
      let pick = -1;
      let best = Infinity;
      for (let i = 0; i < this.files.length; i++) {
        const near = i >= from && i <= to;
        if ((!near && i % ANCHOR) || !this.files[i] || this.pictures.has(i) || this.busy.has(i)) continue;
        // what the scroll is heading for comes first, the anchors last
        const cost = Math.abs(i - at) + ((i - at) * this.way < 0 ? 4 : 0) + (near ? 0 : 1000);
        if (cost < best) { best = cost; pick = i; }
      }
      if (pick < 0) return;
      const i = pick;
      this.busy.add(i);
      createImageBitmap(this.files[i]!).then((picture) => {
        if (this.stopped) picture.close();
        else { this.pictures.set(i, picture); this.fresh = true; }
      }, () => { this.files[i] = undefined; }).finally(() => { this.busy.delete(i); this.decode(); });
    }
  }

  destroy() {
    this.stopped = true;
    this.pictures.forEach((picture) => picture.close());
    this.pictures.clear();
  }
}

/** Coarse first (every 16th, then every 8th...), so the whole strip can be scrolled early on. */
export const coarseFirst = (count: number) =>
  [16, 8, 4, 2, 1].reduce<number[]>((list, step) => {
    const seen = new Set(list);
    for (let i = 0; i < count; i += step) if (!seen.has(i)) list.push(i);
    return list;
  }, []);
