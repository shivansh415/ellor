'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap, loadImage, prefersReducedMotion } from '@/lib/gsap';
import { useLang } from './Lang';
import styles from './Showcase.module.css';

const DIR = '/showcase/v1';
/** How much of the film one rib of glass gathers in, as a share of its width. */
const LENS = 0.2;

/** The showcase film behind two doors of ribbed glass. Scrolling slides them apart. */
export default function Showcase() {
  const { ar, t } = useLang();
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const frame = pin.current!;
    const video = film.current!;
    const doors = [...frame.querySelectorAll('canvas')].map((canvas) => ({ canvas, ctx: canvas.getContext('2d')! }));
    const calm = prefersReducedMotion();
    const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const state = { open: calm ? 1 : 0 };
    let size = { W: 1, half: 1, rib: 1, travel: 0 };
    let poster: HTMLImageElement | null = null;
    let live = true;
    let request = 0;

    // each rib is a small lens: it squeezes a wide slice of whatever is behind it
    const draw = () => {
      const { W, half, rib, travel } = size;
      const source = video.readyState >= 2 ? video : poster;
      if (!source || travel * state.open >= half - 1) return;
      const w = source === video ? video.videoWidth : poster!.naturalWidth;
      const h = source === video ? video.videoHeight : poster!.naturalHeight;
      const slice = w * LENS;
      doors.forEach(({ canvas, ctx }, side) => {
        const scale = canvas.width / half;
        const shift = side ? half + travel * state.open : -travel * state.open;
        for (let x = 0; x < half; x += rib) {
          // counted from the seam, so the ribs of both doors mirror each other
          const left = side ? x : half - x - rib;
          const at = Math.min(1, Math.max(0, (left + rib / 2 + shift) / W));
          ctx.drawImage(source, at * (w - slice), 0, slice, h, left * scale, 0, rib * scale + 0.5, canvas.height);
        }
      });
    };
    const measure = () => {
      const W = frame.clientWidth;
      const H = frame.clientHeight;
      size = { W, half: W / 2, rib: parseFloat(getComputedStyle(frame.querySelector('[data-rib]')!).width), travel: video.parentElement!.clientWidth / 2 };
      doors.forEach(({ canvas }) => {
        canvas.width = Math.round(Math.min(480, W / 2));
        canvas.height = Math.round((canvas.width * H) / (W / 2));
      });
      draw();
    };

    const watch = new ResizeObserver(measure);
    watch.observe(frame);
    loadImage(`${DIR}/poster.webp`).then((image) => { if (live) { poster = image; draw(); } });

    // redraw only when the film has a new frame
    const step = () => { draw(); if (live) request = video.requestVideoFrameCallback?.(step) ?? 0; };
    if ('requestVideoFrameCallback' in video) step();
    else (video as HTMLVideoElement).addEventListener('timeupdate', draw);

    // it plays while on screen, and leaving always turns the sound off again
    let wanted = !calm && !saver;
    const chosen = () => { wanted = frame.dataset.paused !== 'true'; };
    frame.addEventListener('choose', chosen);
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { if (wanted) video.play().catch(() => {}); }
      else { video.pause(); video.muted = true; }
    }, { rootMargin: '8% 0px' });
    seen.observe(frame);
    // fetched well before it is needed, so loading and playing never land on the same moment
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      if (wanted) video.preload = 'auto';
    }, { rootMargin: '250% 0px' });
    near.observe(root.current!);

    const ctx = gsap.context(() => {
      if (calm) return;
      gsap.fromTo(state, { open: 0 }, {
        open: 1, ease: 'power2.inOut', onUpdate: () => { frame.style.setProperty('--open', String(state.open)); draw(); },
        scrollTrigger: { trigger: root.current, start: 'top 12%', end: 'bottom 125%', scrub: 0.6 },
      });
    }, root);

    return () => {
      live = false;
      watch.disconnect();
      seen.disconnect();
      near.disconnect();
      if (request) video.cancelVideoFrameCallback(request);
      video.removeEventListener('timeupdate', draw);
      frame.removeEventListener('choose', chosen);
      ctx.revert();
    };
  }, []);

  const toggle = () => {
    const video = film.current!;
    const pause = !video.paused;
    if (pause) video.pause();
    else video.play().catch(() => {});
    pin.current!.dataset.paused = String(pause);
    pin.current!.dispatchEvent(new Event('choose'));
  };
  const sound = () => {
    const video = film.current!;
    video.muted = !video.muted;
    if (!video.muted && video.paused) toggle();
  };

  return (
    <section ref={root} className={styles.section} aria-labelledby="showcase">
      <div ref={pin} className={styles.pin}>
        <h2 id="showcase" className="sr-only">{t('Step inside.')}</h2>
        <div className={styles.film}>
          <video
            ref={film} src={`${DIR}/film.mp4`} poster={`${DIR}/poster.webp`} muted loop playsInline preload="none"
            aria-label={t("A film of finished rooms, stone, glass and light from ELLOR's showcase footage.")}
            onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
          />
          <div className={styles.controls}>
            <button type="button" onClick={toggle}>{t(playing ? 'Pause' : 'Play')}</button>
            <button type="button" onClick={sound}>{t(muted ? 'Play sound' : 'Mute')}</button>
          </div>
        </div>
        {/* the words read across the seam, so Arabic starts on the right door */}
        {(ar ? ['بالدخول', 'تفضّل'] : ['Step', 'inside.']).map((word, i) => (
          <div key={word} className={styles.door} data-side={i ? 'right' : 'left'} aria-hidden="true">
            <canvas />
            <i data-rib />
            <span>{word}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
