'use client';

import { useEffect, useRef, useState } from 'react';
import { img, OBJECTIVES } from '@/lib/content';
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap';
import { useLang } from './Lang';
import styles from './Objective.module.css';

/**
 * Five objectives as one large list. With a mouse, a picture follows the cursor and wipes from row to row;
 * on a touch screen the row in the middle of the screen shows its own picture. A click opens the questions.
 */
export default function Objective() {
  const { ar, t } = useLang();
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const follower = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(-1);
  const [over, setOver] = useState(-1);

  useEffect(() => {
    const box = follower.current!;
    const rows = [...list.current!.children] as HTMLElement[];
    const still = prefersReducedMotion();
    const ctx = gsap.context(() => {
      rows.forEach((row) => {
        ScrollTrigger.create({ trigger: row, start: 'top 58%', end: 'bottom 58%', onToggle: (self) => row.toggleAttribute('data-live', self.isActive) });
      });
    });
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return () => ctx.revert();

    const pictures = [...box.querySelectorAll<HTMLElement>('img')];
    const frame = box.firstElementChild as HTMLElement;
    const time = still ? 0.01 : 0.65;
    const toX = gsap.quickTo(box, 'x', { duration: time, ease: 'power3' });
    const toY = gsap.quickTo(box, 'y', { duration: time, ease: 'power3' });
    const tilt = gsap.quickTo(frame, 'rotation', { duration: 0.7, ease: 'power3' });
    let current = -1;
    let level = 1;
    let lastX = 0;
    let settle = 0;

    const show = (i: number) => {
      if (i === current) return;
      const from = current;
      current = i;
      setOver(i);
      if (i < 0) {
        gsap.to(box, { scale: 0, autoAlpha: 0, duration: still ? 0 : 0.45, ease: 'power3.in', overwrite: 'auto' });
        return;
      }
      const picture = pictures[i];
      gsap.killTweensOf(picture);
      gsap.set(picture, { zIndex: ++level });
      if (from < 0 || still) gsap.set(picture, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1 });
      else {
        gsap.fromTo(picture, { clipPath: i > from ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)', scale: 1.25 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.7, ease: 'power3.inOut' });
      }
      gsap.to(box, { scale: 1, autoAlpha: 1, duration: still ? 0 : 0.6, ease: 'expo.out', overwrite: 'auto' });
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const row = (e.target as HTMLElement).closest('button');
      const i = row ? rows.indexOf(row.closest('li')!) : -1;
      if (current < 0 && i >= 0) {
        toX(e.clientX, e.clientX);
        toY(e.clientY, e.clientY);
      } else {
        toX(e.clientX);
        toY(e.clientY);
      }
      if (!still) {
        tilt(gsap.utils.clamp(-9, 9, (e.clientX - lastX) * 0.5));
        clearTimeout(settle);
        settle = window.setTimeout(() => tilt(0), 90);
      }
      lastX = e.clientX;
      show(i);
    };
    const leave = () => show(-1);
    const area = list.current!;
    area.addEventListener('pointermove', move);
    area.addEventListener('pointerover', move);
    area.addEventListener('pointerleave', leave);
    return () => {
      area.removeEventListener('pointermove', move);
      area.removeEventListener('pointerover', move);
      area.removeEventListener('pointerleave', leave);
      clearTimeout(settle);
      gsap.killTweensOf([box, frame, ...pictures]);
      ctx.revert();
    };
  }, []);

  // the sections below have moved, so their scroll positions are measured again
  const settled = (e: React.TransitionEvent) => {
    if (e.propertyName === 'grid-template-rows') ScrollTrigger.refresh();
  };

  return (
    <section ref={root} className={styles.section}>
      <header className={styles.top}>
        <h2 data-read>{t('The property comes second. The objective comes first.')}</h2>
        <p data-fade>{t('The same property can represent a strong decision for one client and the wrong decision for another. What it is for changes what we ask.')}</p>
      </header>
      <div className={styles.heads} aria-hidden="true">
        <span>{t('Your objective')}</span><span>{t('We ask first about')}</span><span>{t('Then we weigh')}</span>
      </div>
      <ul ref={list} className={styles.list} onTransitionEnd={settled}>
        {OBJECTIVES.map(([name, questions, pic], i) => (
          <li key={name} data-open={open === i || undefined}>
            <h3>
              <button type="button" className={styles.row} aria-expanded={open === i} aria-controls={`objective-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                <span className={styles.name}>{t(name)}</span>
                <span className={styles.first}>{t(questions[0][0])}</span>
                <span className={styles.rest}>{questions.slice(1).map(([title], n) => (n ? t(title).toLowerCase() : t(title))).join(ar ? '، ' : ', ')}</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <span className={styles.thumb}><img src={img(pic)} alt="" loading="lazy" decoding="async" /></span>
                <span className={styles.sign} aria-hidden="true" />
              </button>
            </h3>
            <div className={styles.fold} id={`objective-${i}`} inert={open !== i}>
              <dl>
                {questions.map(([title, detail]) => <div key={title}><dt>{t(title)}</dt><dd>{t(detail)}</dd></div>)}
              </dl>
            </div>
          </li>
        ))}
      </ul>
      <div ref={follower} className={styles.follower} aria-hidden="true">
        <div className={styles.frame}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {OBJECTIVES.map(([name, , pic]) => <img key={name} src={img(pic)} alt="" loading="lazy" decoding="async" />)}
        </div>
        <span className={styles.disc}>{t(over >= 0 && over === open ? 'Close' : 'Open')}</span>
      </div>
    </section>
  );
}
