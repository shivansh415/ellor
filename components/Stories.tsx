'use client';

import { useLang } from './Lang';
import Link from './Link';
import { useLayoutEffect, useRef, useState } from 'react';
import { ARTICLE_SLUG, ARTICLES } from '@/lib/content';
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap';
import Pic from './Pic';
import styles from './Stories.module.css';

const KINDS = ['Everything', ...new Set(ARTICLES.map(([, kind]) => kind))];

/** Every story, with the subjects as buttons. Choosing one uncovers the matching pictures again, one after the other. */
export default function Stories() {
  const { t } = useLang();
  const grid = useRef<HTMLDivElement>(null);
  const [kind, setKind] = useState(KINDS[0]);
  const first = useRef(true);
  const list = ARTICLES.map((article, i) => [article, i] as const).filter(([article]) => kind === KINDS[0] || article[1] === kind);

  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    ScrollTrigger.refresh();
    if (prefersReducedMotion()) return;
    const cards = [...grid.current!.children];
    const ctx = gsap.context(() => {
      gsap.fromTo(cards.map((card) => card.firstElementChild), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, stagger: 0.07, ease: 'expo.inOut' });
      gsap.fromTo(cards.map((card) => card.lastElementChild), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.07, delay: 0.35 });
    });
    return () => ctx.revert();
  }, [kind]);

  return (
    <section className={styles.section}>
      <div className={styles.kinds} role="group" aria-label={t('Choose a subject')}>
        {KINDS.map((name) => <button key={name} type="button" aria-pressed={kind === name} onClick={() => setKind(name)}>{t(name)}</button>)}
      </div>
      <div ref={grid} className={styles.grid} data-odd={list.length % 2 ? '' : undefined}>
        {list.map(([[title, category, pic], i]) => {
          const inner = (
            <>
              <span className={styles.plate}><Pic name={pic} sizes="(max-width: 640px) 92vw, 50vw" /></span>
              <span className={styles.words}>
                <span className={styles.kind}>{t(category)}{i > 0 && `${t(',')} ${t('coming soon')}`}</span>
                <span className={styles.title}>{t(title)}</span>
                {i === 0 && <span className="link">{t('Read the article')}</span>}
              </span>
            </>
          );
          // only the first article is written so far, so only that one is a link
          return i === 0
            ? <Link key={title} className={styles.card} href={`/insights/${ARTICLE_SLUG}`} prefetch={false}>{inner}</Link>
            : <article key={title} className={styles.card}>{inner}</article>;
        })}
      </div>
    </section>
  );
}
