'use client';

import { useLang } from './Lang';
import Link from './Link';
import { useEffect, useRef } from 'react';
import { coarseFirst, FrameStrip } from '@/lib/frame-strip';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { AI_NOTE, FILM_STEPS } from '@/lib/content';
import styles from './Film.module.css';

const COUNT = 96;
const frame = (i: number) => `/film/v2/${String(i + 1).padStart(3, '0')}.webp`;

/** A renovation from first day to finished room, full screen and played by the scroll. Frames load when the section comes near. */
export default function Film({ heading = 'Value can be created, not only found.', more = true }: { heading?: string; more?: boolean }) {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = root.current!;
    const view = canvas.current!;
    const g = view.getContext('2d')!;
    const steps = [...section.querySelectorAll<HTMLElement>('[data-step]')];
    const still = prefersReducedMotion();
    const state = { t: still ? 1 : 0 };
    // a phone plays every second frame: half the download, and the scroll still reads as film
    const step = matchMedia('(max-width: 860px)').matches ? 2 : 1;
    const strip = new FrameStrip(Array.from({ length: COUNT / step }, (_, i) => frame(i ? i * step + step - 1 : 0)));
    const end = COUNT / step - 1;
    strip.seek(state.t * end, true);
    let shown = -1;

    const draw = () => {
      const now = strip.now();
      const ratio = Math.min(2, devicePixelRatio);
      const w = Math.round(view.clientWidth * ratio);
      const h = Math.round(view.clientHeight * ratio);
      if (view.width !== w || view.height !== h) { view.width = w; view.height = h; }
      if (now && w) for (const [picture, share] of [[now[0], 1], [now[1], now[2]]] as const) {
        if (!picture) continue;
        const scale = Math.max(w / picture.width, h / picture.height);
        // on a tall screen the crop stays on the people at work, right of centre
        const x = (w - picture.width * scale) * (w < h ? 0.62 : 0.5);
        g.globalAlpha = share;
        g.drawImage(picture, x, (h - picture.height * scale) / 2, picture.width * scale, picture.height * scale);
      }
    };
    const words = () => {
      strip.seek(state.t * end);
      section.style.setProperty('--t', state.t.toFixed(4));
      const now = FILM_STEPS.findLastIndex(([, , from]) => state.t >= from);
      if (now !== shown) {
        shown = now;
        steps.forEach((step, i) => step.toggleAttribute('data-on', i === now));
      }
    };

    const play = (_time: number, delta: number) => { if (strip.tick(Math.min(delta, 50))) draw(); };
    gsap.ticker.add(play);
    words();
    const near = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      near.disconnect();
      strip.load(still ? [end] : coarseFirst(end + 1));
    }, { rootMargin: '150% 0%' });
    near.observe(section);

    const size = new ResizeObserver(draw);
    size.observe(view);
    const tween = still ? null : gsap.fromTo(state, { t: 0 }, { t: 1, ease: 'none', onUpdate: words, scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
    return () => {
      gsap.ticker.remove(play);
      strip.destroy();
      near.disconnect();
      size.disconnect();
      tween?.scrollTrigger?.kill();
      tween?.kill();
    };
  }, []);

  return (
    <section ref={root} className={styles.section}>
      <div className={styles.pin}>
        <canvas ref={canvas} className={styles.film} role="img" aria-label={t('Workers strip an old living room, plaster it, lay a stone floor and finish it as a calm modern room.')} />
        <div className={styles.words}>
          <h2>{t(heading)}</h2>
          <ol className={styles.steps}>
            {FILM_STEPS.map(([title, text], i) => (
              <li key={title} data-step data-on={i === 0 || undefined}><h3>{t(title)}</h3><p>{t(text)}</p></li>
            ))}
          </ol>
          {more && <Link className="btn btn-line" href="/property-renovation-dubai" prefetch={false}>{t('Explore property enhancement')}</Link>}
        </div>
        <div className={styles.foot}>
          <div className={styles.scale} aria-hidden="true"><span>{t('Before')}</span><i /><span>{t('After')}</span></div>
          <p>{t(AI_NOTE)}</p>
        </div>
      </div>
    </section>
  );
}
