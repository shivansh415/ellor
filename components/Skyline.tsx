'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap';
import { photoBehindHeader } from '@/lib/paper';
import Pic from './Pic';
import styles from './Skyline.module.css';

/** How much of each photograph stands above the ground, left to right. The words sit over the low side. */
const SHAPES = [
  [13, 21, 16, 25, 60, 88, 71],
  [19, 12, 23, 17, 88, 58, 76],
  [11, 18, 25, 20, 52, 73, 92],
  [22, 15, 19, 12, 70, 92, 55],
];

/** The top of a page: rooms stand along the ground like a skyline, and scrolling grows them into a full wall of photographs. */
export default function Skyline({ pics, shape = 0, children }: { pics: readonly string[]; shape?: number; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const section = root.current!;
    const row = section.querySelector<HTMLElement>('[data-row]')!;
    const words = section.querySelector<HTMLElement>('[data-words]')!;
    const towers = [...row.children];
    const mm = gsap.matchMedia();
    mm.add('(min-width: 861px) and (min-height: 561px)', () => {
      // the tallest finish first, then the low ones rise past the words
      const line = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.5} });
      line.to(words, { y: () => -innerHeight * 0.22, duration: 0.7 }, 0)
        .to(words, { autoAlpha: 0, duration: 0.3 }, 0.12)
        .to([...towers].reverse(), { '--g': 1, duration: 0.7, stagger: 0.05, ease: 'power1.inOut' }, 0);
      // the menu turns white only while the grown wall is behind it
      const check = () => {
        const { top, bottom } = section.getBoundingClientRect();
        photoBehindHeader('skyline', -top > (section.offsetHeight - innerHeight) * 0.62 && bottom > 50);
      };
      const edge = ScrollTrigger.create({ trigger: section, start: 'top top', end: 'bottom top', onUpdate: check, onToggle: check, onRefresh: check });
      return () => { line.kill(); edge.kill(); photoBehindHeader('skyline', false); };
    });
    mm.add('(max-width: 860px), (max-height: 560px)', () => {
      gsap.to(towers, { '--g': 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: row, start: 'clamp(top 60%)', end: 'top 8%', scrub: 0.4 } });
    });
    mm.add('(hover: hover) and (pointer: fine)', () => {
      const move = (e: PointerEvent) => row.style.setProperty('--mx', String((e.clientX / innerWidth - 0.5) * -2));
      section.addEventListener('pointermove', move);
      return () => section.removeEventListener('pointermove', move);
    });
    return () => mm.revert();
  }, []);

  return (
    <header ref={root} className={styles.section}>
      <div className={styles.pin}>
        <div className={styles.words} data-words>{children}</div>
        <div className={styles.row} data-row aria-hidden="true">
          {pics.slice(0, 7).map((pic, i) => (
            <span key={pic} className={styles.tower} style={{ '--h': `${SHAPES[shape % SHAPES.length][i]}%`, '--i': i } as CSSProperties}>
              <Pic name={pic} sizes="(max-width: 860px) 60vw, 38vw" eager />
            </span>
          ))}
        </div>
      </div>
    </header>
  );
}
