'use client';

import { useLang } from './Lang';
import Link from './Link';
import { useEffect, useRef } from 'react';
import { ARTICLE_SLUG, ARTICLES, img } from '@/lib/content';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { paperBehindHeader } from '@/lib/paper';
import { useSite } from './SiteProvider';
import styles from './Insights.module.css';

const WORD = [...'INSIGHT'];
/** joined letters cannot be spread out, so Arabic spreads two words */
const WORD_AR = ['رؤى', 'عقارية'];
const INTRO = ['story-couple', 'story-report'] as const;
/** where each set stands complete, as a part of the whole scroll */
const REST = [0.5, 1] as const;

function Card({ index }: { index: number }) {
  const { t } = useLang();
  const [title, category, pic] = ARTICLES[index];
  const inner = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={img(pic)} alt="" loading="lazy" decoding="async" />
      <span className={styles.kind}>{t(category)}{index > 0 && `${t(',')} ${t('coming soon')}`}</span>
      <span className={styles.title}>{t(title)}</span>
    </>
  );
  // only the first article is written so far, so only that one is a link
  return index === 0 ? <Link className={styles.card} href={`/insights/${ARTICLE_SLUG}`} prefetch={false}>{inner}</Link> : <div className={styles.card}>{inner}</div>;
}

/** Two pictures part around the heading, three stories rise, then a darker sheet wipes up with the next three. */
export default function Insights() {
  const root = useRef<HTMLElement>(null);
  const { lenis } = useSite();
  const { ar, t } = useLang();

  useEffect(() => {
    const section = root.current!;
    const q = gsap.utils.selector(section);
    const still = prefersReducedMotion();
    let light = false;
    const header = (on: boolean) => {
      if (on !== light) paperBehindHeader('insights', (light = on));
    };
    const ctx = gsap.context(() => {
      const [first, second] = q(`.${styles.sheet}`);
      if (still) {
        gsap.to({}, { scrollTrigger: { trigger: section, start: 'top 40px', endTrigger: second, end: 'top 40px', onToggle: (self) => header(self.isActive) } });
        return;
      }
      let line: gsap.core.Timeline | undefined;
      // the header is dark over the light sheet, and turns light once the second sheet has reached it
      const check = () => {
        const { top, bottom } = section.getBoundingClientRect();
        header(top < 40 && bottom > 40 && (line?.time() ?? 0) < 2.99);
      };
      line = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.4, invalidateOnRefresh: true,
          onUpdate: check, onToggle: check, onRefresh: check,
        },
        onUpdate: check,
      });
      gsap.to({}, { scrollTrigger: { trigger: section, start: 'top 40px', end: 'bottom 40px', onToggle: check } });
      const [left, right] = q(`.${styles.side}`);
      const cards = first.querySelectorAll(`.${styles.card}`);
      gsap.set(cards, { clipPath: 'inset(100% 0% 0% 0%)' });
      const height = () => innerHeight;
      line.to(right, { y: () => -height() * 1.15, duration: 1.15 }, 0)
        .to(left, { y: () => height() * 1.05, duration: 1.3 }, 0)
        .to(q(`.${styles.heading}`), { y: () => -height() * 0.32, duration: 0.8 }, 0)
        .to(q(`.${styles.heading}`), { autoAlpha: 0, filter: 'blur(10px)', duration: 0.35 }, 0.45)
        .to(cards, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, stagger: 0.07, ease: 'power2.out' }, 0.75)
        .fromTo(first.querySelector(`.${styles.caption}`), { autoAlpha: 0, filter: 'blur(8px)' }, { autoAlpha: 1, filter: 'blur(0px)', duration: 0.35 }, 1)
        .fromTo(second, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1 }, 1.95)
        .fromTo(first.querySelectorAll('img'), { scale: 1.16 }, { scale: 1, duration: 2.25 }, 0.75)
        .fromTo(second.querySelectorAll('img'), { scale: 1.16 }, { scale: 1, duration: 1.5 }, 1.95)
        .to({}, { duration: 0.45 }, 3.05);
    }, section);
    return () => {
      ctx.revert();
      header(false);
    };
  }, []);

  // a link reached with the keyboard is brought into view
  const focus = (e: React.FocusEvent) => {
    if (!lenis.current || !(e.target as HTMLElement).matches(':focus-visible')) return;
    const section = root.current!;
    const sheet = Number((e.target as HTMLElement).closest<HTMLElement>('[data-sheet]')!.dataset.sheet);
    lenis.current.scrollTo(section.getBoundingClientRect().top + scrollY + (section.offsetHeight - innerHeight) * REST[sheet], { immediate: true });
  };

  return (
    <section ref={root} className={styles.section} onFocus={focus}>
      <div className={styles.stage}>
        {[0, 1].map((set) => (
          <div key={set} className={styles.sheet} data-sheet={set}>
            <span className={styles.leaves} aria-hidden="true" />
            {set === 0
              ? <p className={styles.caption}>{t('Property decisions improve when market noise is replaced with context.')}</p>
              : <p className={styles.caption}><Link className="btn" href="/insights" prefetch={false}>{t('Explore insights')}</Link></p>}
            <div className={styles.cards}>
              {[0, 1, 2].map((i) => <Card key={i} index={set * 3 + i} />)}
            </div>
            <span className={styles.giant} aria-hidden="true">{(ar ? WORD_AR : WORD).map((letter, i) => <i key={i}>{letter}</i>)}</span>
          </div>
        ))}
        <div className={styles.intro}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {INTRO.map((pic) => <span key={pic} className={styles.side}><img src={img(pic)} alt="" loading="lazy" decoding="async" /></span>)}
          <h2 className={styles.heading}>{t('Insight before inventory.')}</h2>
        </div>
      </div>
    </section>
  );
}
