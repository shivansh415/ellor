'use client';

import { useLang } from './Lang';
import Link from './Link';
import { Fragment, useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { HeroFilm, LAST_FRAME, type Framing } from '@/lib/hero-film';
import { SkyWord } from '@/lib/sky-word';
import Preloader from './Preloader';
import { useSite } from './SiteProvider';
import styles from './Hero.module.css';

type Loading = ReturnType<HeroFilm['use']>;

const TITLE = ['Property with', 'perspective.'];
const INTRO =
  'Premium real estate advisory, brokerage and asset management for investors, owners and buyers who expect a clear reason behind every property decision.';

/** The blank panel on the living room wall, as shares of the last picture. */
const BOARD = { x: 0.618, y: 0.2515, w: 0.273, h: 0.2775 };

let placed = '';

/** Puts the paragraph on the panel. Where the panel is cut off or too small to read on, it stays with the headline. */
function placeOnBoard(box: HTMLElement, film: HeroFilm) {
  const W = box.clientWidth;
  const H = box.clientHeight;
  const picture = film.cover(1760, 990, W, H);
  const x = picture.x + BOARD.x * picture.w;
  const width = BOARD.w * picture.w;
  // most pictures of the walk leave the panel where it was, and then nothing needs measuring again
  const place = [W, H, x, picture.y, width].map(Math.round).join();
  if (place === placed && box.dataset.placed) return;
  placed = place;
  box.dataset.placed = '1';
  const fits = W > H && width >= 330 && x + width <= W - 8;
  box.toggleAttribute('data-board', fits);
  if (!fits) return;
  box.style.setProperty('--bx', `${x}px`);
  box.style.setProperty('--by', `${picture.y + BOARD.y * picture.h}px`);
  box.style.setProperty('--bw', `${width}px`);
  box.style.setProperty('--bh', `${BOARD.h * picture.h}px`);
}

/** Letters, or whole words where the letters join up. */
const pieces = (text: string, joined: boolean) => (joined ? text.split(/( )/) : [...text]);
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);

export default function Hero() {
  const { lenis, introPlaying, finishIntro } = useSite();
  const { ar, t } = useLang();
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sky = useRef<HTMLCanvasElement>(null);
  const inside = useRef<HTMLDivElement>(null);
  const film = useRef<HeroFilm | null>(null);
  const [loading, setLoading] = useState<Loading | null>(null);

  // the film itself
  useEffect(() => {
    const player = new HeroFilm(canvas.current!);
    const portrait = window.matchMedia('(orientation: portrait)');
    const framing = (): Framing => (portrait.matches ? 'm' : 'w');
    const turn = () => player.use(framing());
    film.current = player;
    player.onDraw = () => placeOnBoard(inside.current!, player);
    if (prefersReducedMotion()) player.state.frame = LAST_FRAME; // the room, still
    setLoading(player.use(framing()));
    portrait.addEventListener('change', turn);
    return () => {
      portrait.removeEventListener('change', turn);
      player.destroy();
      film.current = null;
    };
  }, []);

  // the opening always starts from the top of the walk
  useEffect(() => {
    if (!introPlaying) return;
    window.history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    if (prefersReducedMotion()) finishIntro();
    return () => {
      window.history.scrollRestoration = 'auto';
    };
  }, [introPlaying, finishIntro]);

  // the walk, once the opening has handed over
  useEffect(() => {
    if (introPlaying || !loading || prefersReducedMotion()) return;
    const player = film.current!;
    const slot = document.querySelector<SVGElement>('[data-nav-word]')!;
    const word = new SkyWord(sky.current!, player, slot);
    const place = () => placeOnBoard(inside.current!, player);
    player.onDraw = () => { word.draw(); place(); };

    const ctx = gsap.context(() => {
      // the name rises out of the city, then the words arrive
      gsap.timeline({ onUpdate: player.invalidate })
        .to(player.state, { zoom: 1.035, duration: 2.2, ease: 'power2.out' }, 0)
        .fromTo(word.state, { rise: 0 }, { rise: 1, duration: 2, ease: 'expo.out' }, 0.1)
        .fromTo('[data-line], [data-enter]', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.15, ease: 'power3.out' }, 0.9);

      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.7 },
        onUpdate: player.invalidate,
      })
        .to('[data-outside]', { y: -40, autoAlpha: 0, duration: 0.06, ease: 'power1.in' }, 0.005)
        .fromTo(word.state, { fly: 0 }, { fly: 1, duration: 0.2 }, 0.02)
        .fromTo(player.state, { frame: 0 }, { frame: LAST_FRAME, duration: 0.68 }, 0)
        .to('[data-edges]', { opacity: 0.55, duration: 0.3 }, 0.1)
        .fromTo('[data-dim]', { opacity: 0 }, { opacity: 1, duration: 0.16 }, 0.58)
        .set('[data-inside]', { visibility: 'visible' }, 0.6)
        // the headline lies along the wall and turns to face you as you stop
        .fromTo('[data-title]', { rotationY: 58, z: -260 }, { rotationY: 0, z: 0, duration: 0.22, ease: 'power2.out' }, 0.6)
        .fromTo('[data-char]', { yPercent: 115 }, { yPercent: 0, duration: 0.09, stagger: { amount: 0.1 }, ease: 'power3.out' }, 0.61)
        .fromTo('[data-wash]', { opacity: 0 }, { opacity: 1, duration: 0.08 }, 0.68)
        .fromTo('[data-ink]', { opacity: 0 }, { opacity: 1, duration: 0.004, stagger: { amount: 0.15 } }, 0.73)
        .fromTo('[data-action]', { autoAlpha: 0, clipPath: `inset(0% ${ar ? 0 : 100}% 0% ${ar ? 100 : 0}% round 99px)` }, { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0% round 99px)', duration: 0.07, stagger: 0.03, ease: 'power2.out' }, 0.89)
        .to({}, { duration: 0.02 }, 0.98);

      // the words are gone before they would slide under the header
      gsap.fromTo('[data-inside]', { opacity: 1 }, { opacity: 0, ease: 'none', immediateRender: false, scrollTrigger: { trigger: root.current, start: 'bottom bottom', end: 'bottom 55%', scrub: true } });

      // the view leans a little with the pointer
      gsap.matchMedia().add('(hover: hover) and (pointer: fine)', () => {
        const x = gsap.quickTo(player.state, 'x', { duration: 1.4, ease: 'power3.out', onUpdate: player.invalidate });
        const y = gsap.quickTo(player.state, 'y', { duration: 1.4, ease: 'power3.out', onUpdate: player.invalidate });
        const lean = (e: PointerEvent) => {
          x(1 - (2 * e.clientX) / window.innerWidth);
          y(1 - (2 * e.clientY) / window.innerHeight);
        };
        window.addEventListener('pointermove', lean);
        return () => window.removeEventListener('pointermove', lean);
      });
    }, root);
    return () => {
      player.onDraw = place;
      ctx.revert();
      word.destroy();
    };
  }, [introPlaying, loading, ar]);

  const stepInside = () => {
    const end = root.current!.offsetTop + root.current!.offsetHeight - window.innerHeight;
    lenis.current?.scrollTo(end, { duration: 8, easing: easeInOut });
  };

  return (
    <section ref={root} className={styles.hero}>
      {introPlaying && <Preloader film={loading} onDone={finishIntro} />}
      <div className={styles.pin}>
        <canvas
          ref={canvas}
          className={styles.film}
          role="img"
          aria-label={t('A villa terrace with an infinity pool facing the Burj Khalifa at dusk. The view moves through the open glass doors and stops in a warm travertine living room.')}
        />
        <div className={styles.edges} data-edges aria-hidden="true" />
        <canvas ref={sky} className={styles.film} aria-hidden="true" />
        <div className={styles.dim} data-dim aria-hidden="true" />

        <div className={styles.outside}>
          <div className={styles.leaving} data-outside>
            <p className={styles.line} data-line>{t('Every property decision deserves a clear reason.')}</p>
          </div>
          <div className={styles.leaving} data-outside>
            <button type="button" className={styles.enter} data-enter onClick={stepInside}>{t('Scroll to step inside')}</button>
          </div>
        </div>

        <div ref={inside} className={styles.inside} data-inside>
          <h1 aria-label={TITLE.map(t).join(' ')}>
            <span className={styles.title} data-title aria-hidden="true">
              {TITLE.map((line) => (
                <span key={line} className={styles.row}>
                  {pieces(t(line), ar).map((char, i) => <i key={i} data-char>{char}</i>)}
                </span>
              ))}
            </span>
          </h1>
          <p className={styles.intro}>
            <span className={styles.wash} data-wash aria-hidden="true" />
            <span className="sr-only">{t(INTRO)}</span>
            <span className={styles.ink} aria-hidden="true">
              {t(INTRO).split(' ').map((word, w) => (
                <Fragment key={w}>
                  <span className={styles.word}>{pieces(word, ar).map((char, i) => <i key={i} data-ink>{char}</i>)}</span>{' '}
                </Fragment>
              ))}
            </span>
          </p>
          <div className={styles.actions}>
            <div data-action><Link className="btn" href="/book-consultation" prefetch={false}>{t('Book a private consultation')}</Link></div>
            <div data-action><Link className={styles.more} href="/how-we-work" prefetch={false}>{t('Explore how we work')}</Link></div>
          </div>
        </div>
      </div>
    </section>
  );
}
