'use client';

import { useLang } from './Lang';
import Link from './Link';
import { useEffect, useRef } from 'react';
import { img, SERVICES } from '@/lib/content';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { useSite } from './SiteProvider';
import styles from './Ask.module.css';

/** The page holds still while scrolling down carries the four services past from right to left. */
export default function Ask() {
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const { lenis } = useSite();
  const { ar, t } = useLang();

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const section = root.current!;
    const track = rail.current!;
    const pictures = [...track.querySelectorAll<HTMLElement>('img')];
    const travel = () => Math.max(0, track.scrollWidth - track.parentElement!.clientWidth);
    const size = () => { section.style.height = `${innerHeight + travel()}px`; };
    size();
    addEventListener('resize', size);
    const ctx = gsap.context(() => {
      const line = gsap.timeline({ defaults: { ease: 'none', duration: 1 }, scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true } });
      line.fromTo(track, { x: 0 }, { x: () => travel() * (ar ? 1 : -1) }, 0);
      line.fromTo(pictures, { xPercent: -7 }, { xPercent: 7 }, 0);
      line.fromTo(section, { '--t': 0 }, { '--t': 1 }, 0);
    });
    return () => {
      removeEventListener('resize', size);
      ctx.revert();
      section.style.height = '';
    };
  }, [ar]);

  // a card reached with the keyboard is brought into view
  const focus = (e: React.FocusEvent) => {
    const card = (e.target as HTMLElement).closest('a');
    if (!card || !lenis.current || !card.matches(':focus-visible')) return;
    const track = rail.current!;
    const travel = Math.max(0, track.scrollWidth - track.parentElement!.clientWidth);
    const y = root.current!.getBoundingClientRect().top + scrollY + Math.min(travel, Math.max(0, (ar ? track.scrollWidth - card.offsetLeft - card.offsetWidth : card.offsetLeft) - 40));
    lenis.current.scrollTo(y, { immediate: true });
  };

  return (
    <section ref={root} className={styles.section} data-light>
      <div className={styles.pin}>
        <div ref={rail} className={styles.rail} onFocus={focus}>
          <header className={styles.top}>
            <h2 data-rise>{t('Which question brought you here?')}</h2>
            <p data-fade>{t('Four services, each one the answer to a question owners and investors actually ask.')}</p>
          </header>
          {SERVICES.map((service) => (
            <Link key={service.slug} className={styles.card} href={`/${service.slug}`} prefetch={false}>
              <span className={styles.picture}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img(service.pic)} alt="" loading="lazy" decoding="async" />
              </span>
              <span className={styles.question}>{t(service.question)}</span>
              <span className={styles.name}>{t(service.name)}</span>
            </Link>
          ))}
        </div>
        <span className={styles.progress} aria-hidden="true" />
      </div>
    </section>
  );
}
