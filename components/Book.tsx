'use client';

import { useLang } from './Lang';
import Link from './Link';
import { useEffect, useRef, type ReactNode } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap';
import { paperBehindHeader } from '@/lib/paper';
import { LETTERS, WORD } from '@/lib/wordmark';
import styles from './Book.module.css';

const HEADING = 'More than access to property.';
const WHO = 'ELLOR is a Dubai-based real estate advisory, brokerage and asset services company built around long-term property decisions.';
const ROLE = 'Our role is not to create more choice.';
const PERSPECTIVE = 'It is to bring perspective to the choice that matters.';
const WORK = ['Advisory', 'Brokerage', 'Asset services'];
const CARDS = ['Acquire', 'Lease', 'Own', 'Enhance', 'Review', 'Reposition'];

const LEAVES = 5;
const FIRST_TURN = 0.25;
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * (3 - 2 * t);
const ease = (t: number, from: number, length: number) => smooth(clamp((t - from) / length));

/** Where every leaf is at a moment of the scroll. On a narrow screen one page fills the view, so the book also slides from left to right. */
function schedule(narrow: boolean) {
  const step = narrow ? 2.15 : 1.6;
  const turns = Array.from({ length: LEAVES }, (_, i) => FIRST_TURN + i * step);
  const end = turns[LEAVES - 1] + 1.15;
  const rests = [0, ...turns.flatMap((at, i) => (narrow && i < LEAVES - 1 ? [at + 1, at + 1.85] : [at + 1]))];
  return { turns, end, rests };
}

function Wordmark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={`${WORD.x} ${WORD.y} ${WORD.width} ${WORD.height}`} fill="currentColor" role="img" aria-label="ELLOR">
      {LETTERS.map((d) => <path key={d} d={d} />)}
    </svg>
  );
}

/** An Arabic book opens from the other side: the whole volume is mirrored, and every page is turned back so it reads. */
function Turned({ children }: { children: ReactNode }) {
  return useLang().ar ? <div className={styles.turned}>{children}</div> : children;
}
type Side = 'left' | 'right';
const useSide = (side: Side): Side => (useLang().ar ? (side === 'left' ? 'right' : 'left') : side);

function Page({ side: logical, number, art, children, pop }: { side: Side; number: number; art?: string; children?: ReactNode; pop?: ReactNode }) {
  const { t } = useLang();
  const side = useSide(logical);
  return (
    <Turned>
      <div className={styles.page} data-side={side}>
        {art && <div className={styles.art} data-art={art} />}
        {children}
        {side === 'left'
          ? <span className={styles.mark}><Wordmark /></span>
          : <Link className={styles.about} href="/about" prefetch={false}>{t('Discover ELLOR')}</Link>}
        <span className={styles.number} aria-hidden="true">{String(number).padStart(2, '0')}</span>
      </div>
      {pop}
      <div className={styles.light} data-side={side} aria-hidden="true" />
    </Turned>
  );
}

function City({ side }: { side: Side }) {
  return <div className={styles.city} data-side={useSide(side)} aria-hidden="true" />;
}

function Garden({ side }: { side: Side }) {
  return (
    <div className={styles.garden} data-side={useSide(side)} aria-hidden="true">
      <div className={styles.trees} />
      <div className={styles.flap}><div className={styles.lawn} /><div className={styles.blank} /></div>
    </div>
  );
}

export default function Book() {
  const { ar, t } = useLang();
  const root = useRef<HTMLElement>(null);
  const book = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = root.current!;
    const volume = book.current!;
    const leaves = [...volume.querySelectorAll<HTMLElement>('[data-leaf]')];
    const faces = leaves.map((leaf) => [...leaf.children] as HTMLElement[]);
    const still = prefersReducedMotion();
    const state = { t: 0 };
    let open = -1;

    const draw = (narrow: boolean, { turns, rests }: ReturnType<typeof schedule>) => {
      // with reduced motion the pages change, but nothing travels
      const t = still ? rests.reduce((best, rest) => (Math.abs(rest - state.t) < Math.abs(best - state.t) ? rest : best)) : state.t;
      const turned = turns.map((at) => ease(t, at, 1));

      let x = -0.5;
      if (narrow) {
        turns.forEach((at, i) => {
          x += ease(t, at + 0.1, 0.8);
          if (i < LEAVES - 1) x -= ease(t, at + 1.25, 0.6);
        });
      } else x += (turned[0] + turned[LEAVES - 1]) / 2;
      const shut = 1 - turned[0] + turned[LEAVES - 1];
      const scale = 1 - shut * (narrow ? 0.06 : 0.16);
      volume.style.transform = `${ar ? 'scaleX(-1) ' : ''}translate3d(${x * 50}%, 0, 0) scale(${scale})`;

      leaves.forEach((leaf, i) => {
        const p = turned[i];
        const lift = Math.sin(p * Math.PI);
        const z = (LEAVES - i) * 1.5 * (1 - p) + (i + 1) * 1.5 * p;
        leaf.style.transform = `translateZ(${z}px) rotateY(${-180 * p}deg)`;
        // light on the moving page, and the shadow it throws on the page below
        // (it is gone by the time the page stands upright, so it never switches sides at full strength)
        const right = i > 0 ? Math.max(0, Math.sin(turned[i - 1] * 2 * Math.PI)) : 0;
        const left = i < LEAVES - 1 ? Math.max(0, -Math.sin(turned[i + 1] * 2 * Math.PI)) : 0;
        faces[i][0].style.setProperty('--shade', (lift * 0.34 + right * 0.5).toFixed(3));
        faces[i][1].style.setProperty('--shade', (lift * 0.44 + left * 0.4).toFixed(3));
      });
      volume.style.setProperty('--left', clamp(turned[0] * 2 - 1).toFixed(3));
      volume.style.setProperty('--right', clamp(1 - turned[LEAVES - 1] * 2).toFixed(3));

      // the city stands up as its pages open and lies flat before it is covered
      const up = ease(t, turns[1] + 0.35, 0.8);
      const down = ease(t, turns[2] - 0.1, 0.4);
      volume.style.setProperty('--city', `${-84 * (1 - up) - 13 * up * (1 - down)}deg`);
      volume.style.setProperty('--sun', ease(t, turns[1] + 0.6, narrow ? 1.7 : 1.1).toFixed(3));
      // the blank flap falls and shows the one villa behind it
      volume.style.setProperty('--flap', `${180 * (1 - ease(t, turns[2] + 0.6, 0.65))}deg`);

      const now = turned.filter((p) => p > 0.5).length;
      if (now === open) return;
      open = now;
      faces.forEach(([front, back], i) => {
        front.inert = i !== now;
        back.inert = i !== now - 1;
      });
    };

    const mm = gsap.matchMedia();
    mm.add({ narrow: '(orientation: portrait) and (max-width: 960px)', wide: 'not all and (orientation: portrait) and (max-width: 960px)' }, (context) => {
      const narrow = !!context.conditions!.narrow;
      const plan = schedule(narrow);
      open = -1;
      draw(narrow, plan);
      gsap.fromTo(state, { t: 0 }, {
        t: plan.end, ease: 'none', onUpdate: () => draw(narrow, plan),
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: still ? true : 0.7 },
      });
    });
    const header = ScrollTrigger.create({ trigger: section, start: 'top 40px', end: 'bottom 40px', onToggle: (self) => paperBehindHeader('book', self.isActive) });

    return () => {
      mm.revert();
      header.kill();
      paperBehindHeader('book', false);
    };
  }, [ar]);

  return (
    <section ref={root} className={styles.section} aria-label={t('Who ELLOR is')}>
      <div className="sr-only">
        <h2>{t(HEADING)}</h2>
        <p>{t(WHO)}</p>
        <p>{t(ROLE)} {t(PERSPECTIVE)}</p>
        <p>{CARDS.map(t).join(ar ? '، ' : ', ')}</p>
      </div>
      <div className={styles.pin}>
        <div ref={book} className={styles.book}>
          <div className={styles.shadow} aria-hidden="true" />

          <div className={styles.leaf} data-leaf>
            <div className={`${styles.face} ${styles.cover}`}>
              <div className={styles.lettering}>
                <Wordmark />
                <p aria-hidden="true"><span>{t('Property with')}</span><span>{t('perspective')}</span></p>
              </div>
              <div className={styles.light} data-side="right" />
            </div>
            <div className={`${styles.face} ${styles.back} ${styles.board}`} data-side="left">
              <Page side="left" number={1}>
                <p className={styles.opening} aria-hidden="true">{t('More than')}<span> {t('access to property.')}</span></p>
                <p className={styles.note} aria-hidden="true">{t(WHO)}</p>
                <p className={styles.across} aria-hidden="true">{t('access to property.')}</p>
              </Page>
            </div>
          </div>

          <div className={styles.leaf} data-leaf>
            <div className={styles.face}>
              <Page side="right" number={2}>
                <ul className={styles.strips}>
                  {WORK.map((name) => <li key={name}>{t(name)}</li>)}
                </ul>
                <p className={styles.across} aria-hidden="true">{t('access to property.')}</p>
              </Page>
            </div>
            <div className={`${styles.face} ${styles.back}`}>
              <Page side="left" number={3} art="rose" pop={<City side="left" />}>
                <p className={styles.title} aria-hidden="true">{t(ROLE)}</p>
              </Page>
            </div>
          </div>

          <div className={styles.leaf} data-leaf>
            <div className={styles.face}>
              <Page side="right" number={4} art="rose" pop={<City side="right" />}>
                <div className={styles.sky} aria-hidden="true"><i /></div>
              </Page>
            </div>
            <div className={`${styles.face} ${styles.back}`}>
              <Page side="left" number={5} art="lagoon" pop={<Garden side="left" />}>
                <p className={styles.title} data-long aria-hidden="true">{t(PERSPECTIVE)}</p>
              </Page>
            </div>
          </div>

          <div className={styles.leaf} data-leaf>
            <div className={styles.face}><Page side="right" number={6} art="lagoon" pop={<Garden side="right" />} /></div>
            <div className={`${styles.face} ${styles.back}`}>
              <Page side="left" number={7}>
                <p className={styles.title} aria-hidden="true">{t('Property with perspective.')}</p>
                <Link className={`btn ${styles.cta}`} href="/about" prefetch={false}>{t('Discover ELLOR')}</Link>
                <div className={styles.crayon} aria-hidden="true" />
              </Page>
            </div>
          </div>

          <div className={styles.leaf} data-leaf>
            <div className={`${styles.face} ${styles.board}`} data-side="right">
              <Page side="right" number={8} art="sand">
                <ul className={styles.cards} aria-hidden="true">
                  {CARDS.map((name, i) => (
                    <li key={name}><i style={{ backgroundPosition: `${(i % 3) * 50}% ${i > 2 ? 90 : 15}%` }} />{t(name)}</li>
                  ))}
                </ul>
              </Page>
            </div>
            <div className={`${styles.face} ${styles.back} ${styles.cover}`} data-end>
              <div className={styles.light} data-side="left" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
