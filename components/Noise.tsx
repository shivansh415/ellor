'use client';

import { Fragment, useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap';
import { paperBehindHeader } from '@/lib/paper';
import { useLang } from './Lang';
import styles from './Noise.module.css';

type Pill = { noise: string; photo: string };

const DIR = '/noise/v1';
const CLAIM: (string | Pill)[][] = [
  ['In Dubai,', { noise: 'Hot deal', photo: 'skyline' }, 'opportunity'],
  ['is rarely', { noise: 'Last units', photo: 'lounge' }, 'the', { noise: '1% monthly', photo: 'relief' }, 'problem.'],
];
/** The last capsule is the one that opens. */
const TURN: (string | Pill)[] = ['The challenge is knowing what', { noise: 'Guaranteed ROI', photo: 'tower' }, 'deserves attention.'];
const ANSWERS = ['What to acquire.', 'What to hold.', 'What to improve.'];
const WAIT = 'And when the better decision is to wait.';
const ENGLISH = { CLAIM, TURN, ANSWERS, WAIT };
const ARABIC: typeof ENGLISH = {
  CLAIM: [
    ['في دبي،', { noise: 'صفقة ساخنة', photo: 'skyline' }, 'نادراً ما تكون'],
    [{ noise: 'آخر الوحدات', photo: 'lounge' }, 'الفرصة', { noise: '1% شهرياً', photo: 'relief' }, 'هي المشكلة.'],
  ],
  TURN: ['التحدي أن تعرف ما الذي', { noise: 'عائد مضمون', photo: 'tower' }, 'يستحق الاهتمام.'],
  ANSWERS: ['ماذا تشتري.', 'بماذا تحتفظ.', 'ماذا تحسّن.'],
  WAIT: 'ومتى يكون الانتظار هو القرار الأفضل.',
};

const plain = (parts: (string | Pill)[]) => parts.filter((part) => typeof part === 'string').join(' ');
const mix = (from: number, to: number, t: number) => from + (to - from) * t;

function Line({ parts }: { parts: (string | Pill)[] }) {
  return parts.map((part, i) =>
    typeof part === 'string' ? (
      part.split(' ').map((word, w) => <Fragment key={`${i}-${w}`}><span data-w>{word}</span>{' '}</Fragment>)
    ) : (
      <Fragment key={i}>
        <span className={styles.pill} data-pill={part.photo}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${DIR}/${part.photo}.webp`} alt="" loading="lazy" decoding="async" />
          <span className={styles.noise} data-noise>
            <span>{Array.from({ length: 8 }, (_, n) => <b key={n}>{part.noise}</b>)}</span>
          </span>
        </span>{' '}
      </Fragment>
    ),
  );
}

export default function Noise() {
  const { ar, t } = useLang();
  const text = ar ? ARABIC : ENGLISH;
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLImageElement>(null);

  useEffect(() => {
    // the header turns dark while there is paper behind it
    const tone = (paper: boolean) => paperBehindHeader('noise', paper);

    if (prefersReducedMotion()) {
      const paper = ScrollTrigger.create({ trigger: '[data-statement]', start: 'top 40px', end: 'bottom 40px', onToggle: (self) => tone(self.isActive) });
      return () => { paper.kill(); tone(false); };
    }

    // kept here because the timeline still draws once while the section is being taken down
    const section = root.current!;
    const frame = pin.current!;
    const view = scene.current!;
    const photo = picture.current!;
    const state = { open: 0 };
    const hole = frame.querySelector<HTMLElement>('[data-pill="tower"]')!;
    let from = { x: 0, y: 0, w: 1, h: 1, W: 1, H: 1 };

    // (in Arabic the picture is mirrored, so the words keep the open side)
    // the picture sits in the last capsule, then grows from it to the whole screen
    const draw = () => {
      const { x, y, w, h, W, H } = from;
      const open = state.open;
      const rest = 1 - open;
      const inset = [y, W - x - w, H - y - h, x].map((side) => `${side * rest}px`).join(' ');
      view.style.clipPath = `inset(${inset} round ${(h / 2) * rest}px)`;
      view.style.zIndex = open > 0 ? '2' : '0';
      photo.style.transform =
        `translate(${(x + w / 2 - W / 2) * rest * (ar ? -1 : 1)}px, ${(y + h / 2 - H / 2) * rest}px) scale(${mix(Math.max(w / W, h / H), 1, open)})`;
    };
    const measure = () => {
      const box = frame.getBoundingClientRect();
      const r = hole.getBoundingClientRect();
      from = { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height, W: box.width, H: box.height };
      draw();
    };
    const underHeader = () => {
      const { top, bottom } = section.getBoundingClientRect();
      tone(top <= 40 && bottom > 40 && from.y * (1 - state.open) > 40);
    };

    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(frame);
    watch.observe(hole.parentElement!);
    document.fonts.ready.then(measure);

    const ctx = gsap.context(() => {
      gsap.fromTo('[data-claim] [data-w]', { opacity: 0.14 }, {
        opacity: 1, stagger: 0.4, ease: 'none',
        scrollTrigger: { trigger: section, start: 'top 70%', end: 'top top', scrub: 0.6 },
      });
      ScrollTrigger.create({ trigger: section, start: 'top 40px', end: 'bottom 40px', onToggle: underHeader });

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.7 },
        onUpdate: underHeader,
      });
      const hush = (pill: string, at: number) => {
        tl.fromTo(`[data-pill="${pill}"] [data-noise]`, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 100%)', duration: 0.07, ease: 'power2.inOut' }, at);
        if (pill !== 'tower') tl.fromTo(`[data-pill="${pill}"] img`, { scale: 1.5 }, { scale: 1, duration: 0.14, ease: 'power2.out' }, at);
      };
      hush('skyline', 0.02);
      hush('lounge', 0.08);
      hush('relief', 0.14);
      tl.fromTo('[data-rule]', { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: 'power2.inOut' }, 0.08)
        .fromTo('[data-turn] [data-w]', { opacity: 0.14 }, { opacity: 1, duration: 0.03, stagger: { amount: 0.1 } }, 0.16);
      hush('tower', 0.28);
      tl.fromTo(state, { open: 0 }, { open: 1, duration: 0.24, ease: 'power2.inOut', onUpdate: draw }, 0.37)
        .fromTo('[data-shade]', { opacity: 0 }, { opacity: 1, duration: 0.12 }, 0.54)
        .fromTo('[data-answer] > span', { yPercent: 115 }, { yPercent: 0, duration: 0.08, stagger: 0.07, ease: 'power3.out' }, 0.6)
        .fromTo('[data-wait] [data-w]', { opacity: 0 }, { opacity: 1, duration: 0.03, stagger: { amount: 0.08 } }, 0.84)
        .to({}, { duration: 0.05 }, 0.95);
    }, root);

    return () => {
      watch.disconnect();
      ctx.revert();
      tone(false);
    };
  }, [ar]);

  return (
    <section ref={root} className={styles.section}>
      <div ref={pin} className={styles.pin}>
        <div className={styles.statement} data-statement>
          <h2 className={styles.claim} data-claim>
            <span className="sr-only">{text.CLAIM.map(plain).join(' ')}</span>
            <span aria-hidden="true">
              {text.CLAIM.map((row, i) => <span key={i} className={styles.row}><Line parts={row} /></span>)}
            </span>
          </h2>
          <div className={styles.rule} data-rule aria-hidden="true" />
          <p className={styles.turn} data-turn>
            <span className="sr-only">{plain(text.TURN)}</span>
            <span aria-hidden="true"><Line parts={text.TURN} /></span>
          </p>
        </div>

        <div ref={scene} className={styles.scene}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={picture} src={`${DIR}/tower-full.webp`} alt={t('One tower standing clear of the morning fog over Dubai.')} loading="lazy" decoding="async" />
          <div className={styles.shade} data-shade aria-hidden="true" />
          <div className={styles.answers}>
            {text.ANSWERS.map((line) => <p key={line} className={styles.answer} data-answer><span>{line}</span></p>)}
            <p className={styles.wait} data-wait>
              {text.WAIT.split(' ').map((word, i) => <Fragment key={i}><span data-w>{word}</span>{' '}</Fragment>)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
