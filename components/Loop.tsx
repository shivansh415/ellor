'use client';

import { useLang } from './Lang';
import Link from './Link';
import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap';
import { img, STAGES } from '@/lib/content';
import { paperBehindHeader } from '@/lib/paper';
import styles from './Loop.module.css';

const clamp = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * (3 - 2 * t);
/** The blocks that close the section turn dark in a fixed, scattered order. */
const CELLS = Array.from({ length: 60 }, (_, i) => ((i * 37 + (i % 7) * 11) % 60) / 60);

/** Six stages travel around a ring. Scrolling brings each one to the front, then the ring closes into the ELLOR mark. */
export default function Loop() {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const orbit = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = root.current!;
    const frame = pin.current!;
    const ring = orbit.current!;
    const tiles = [...ring.querySelectorAll<HTMLElement>('figure')];
    const stages = [...frame.querySelectorAll<HTMLElement>('[data-stage]')];
    const still = prefersReducedMotion();
    const state = { t: 0 };
    let anchor = -90;
    let size = { w: 1, h: 1 };
    let shown = -1;

    const draw = () => {
      const t = state.t;
      const pos = (still ? Math.round(clamp(t / 0.68) * 5) : smooth(clamp(t / 0.68)) * 5);
      const close = smooth(clamp((t - 0.7) / 0.1));
      tiles.forEach((tile, i) => {
        const angle = ((anchor + (i - pos) * 60) * Math.PI) / 180;
        const near = Math.max(0, 1 - Math.abs(i - pos));
        const pull = 1 - close;
        tile.style.transform = `translate(${(Math.cos(angle) * size.w * pull) / 2}px, ${(Math.sin(angle) * size.h * pull) / 2}px) translate(-50%, -50%) scale(${(1 + near * 0.3) * (1 - close)})`;
        tile.style.zIndex = near > 0.5 ? '2' : '1';
        tile.style.setProperty('--near', near.toFixed(3));
      });
      frame.style.setProperty('--close', close.toFixed(3));
      frame.style.setProperty('--blocks', clamp((t - 0.87) / 0.07).toFixed(3));
      const now = close > 0.5 ? -1 : Math.round(pos);
      if (now !== shown) {
        shown = now;
        stages.forEach((stage, i) => stage.toggleAttribute('data-on', i === now));
      }
      // the last words wait until the pictures are out of their way
      frame.toggleAttribute('data-closed', close > 0.94);
      const { top, bottom } = section.getBoundingClientRect();
      paperBehindHeader('loop', top <= 40 && bottom > 40 && t < 0.9);
    };
    const measure = () => {
      anchor = Number(getComputedStyle(frame).getPropertyValue('--anchor')) || -90;
      size = { w: ring.clientWidth, h: ring.clientHeight };
      draw();
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(ring);
    const tween = gsap.fromTo(state, { t: 0 }, { t: 1, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: still ? true : 0.7 } });
    const edge = ScrollTrigger.create({ trigger: section, start: 'top 40px', end: 'bottom 40px', onToggle: draw });
    return () => {
      watch.disconnect();
      tween.scrollTrigger?.kill();
      tween.kill();
      edge.kill();
      paperBehindHeader('loop', false);
    };
  }, []);

  return (
    <section ref={root} className={styles.section}>
      <div ref={pin} className={styles.pin}>
        <h2 className={styles.heading}>{t('One relationship across the property lifecycle.')}</h2>
        <div ref={orbit} className={styles.orbit}>
          <svg className={styles.ring} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <ellipse cx="50" cy="50" rx="49.8" ry="49.8" fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" />
          </svg>
          {STAGES.map(([name, , pic]) => (
            <figure key={name} className={styles.tile} aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img(pic)} alt="" loading="lazy" decoding="async" />
              <figcaption>{t(name)}</figcaption>
            </figure>
          ))}
        </div>
        <ol className={styles.stages}>
          {STAGES.map(([name, text], i) => (
            <li key={name} data-stage data-on={i === 0 || undefined}>
              <span className={styles.count}>{t('Stage')} {i + 1} {t('of')} 6</span>
              <h3>{t(name)}</h3>
              <p>{t(text)}</p>
            </li>
          ))}
        </ol>
        <div className={styles.end}>
          <svg viewBox="0 0 157.59 218.07" fill="currentColor" aria-hidden="true">
            <path d="M78.8,202.86c-35.38,0-64.17-42.09-64.17-93.82S43.42,15.21,78.8,15.21s64.17,42.09,64.17,93.82-28.79,93.82-64.17,93.82M78.8,0C35.35,0,0,48.91,0,109.04s35.35,109.03,78.8,109.03,78.8-48.91,78.8-109.03S122.25,0,78.8,0" />
            <polygon points="116.05 90.57 116.05 62.73 41.65 62.73 41.65 76.5 53.29 76.5 53.29 102.1 41.55 102.1 41.55 115.69 53.29 115.69 53.29 141.57 41.65 141.57 41.65 155.34 116.05 155.34 116.05 127.61 102.35 127.61 102.35 141.57 69.5 141.57 69.5 115.87 95.5 115.87 95.5 102.1 95.42 102.1 69.5 102.1 69.5 76.5 102.35 76.5 102.35 90.57 116.05 90.57" />
          </svg>
          <p>{t('The objective is not to win one transaction. It is to earn the relationship across the asset lifecycle.')}</p>
          <Link className="btn btn-dark" href="/how-we-work" prefetch={false}>{t('See how we work')}</Link>
        </div>
        <div className={styles.blocks} aria-hidden="true">
          {CELLS.map((order, i) => <i key={i} style={{ '--d': order } as React.CSSProperties} />)}
        </div>
      </div>
    </section>
  );
}
