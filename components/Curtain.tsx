'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useEffectEvent, useRef } from 'react';
import { gsap, loadImage, prefersReducedMotion, wait } from '@/lib/gsap';
import { still } from '@/lib/hero-film';
import { photoBehindHeader } from '@/lib/paper';
import { isHome } from '@/lib/voice';
import { LETTERS, WORD } from '@/lib/wordmark';
import { useSite } from './SiteProvider';
import styles from './Curtain.module.css';

/** how much of the screen each tower fills at the moment they stand as a skyline */
const HEIGHTS = [0.34, 0.58, 0.44, 0.8, 0.5, 0.66, 0.38];
/** and the order in which they start */
const ORDER = [3, 1, 4, 0, 2, 1, 4];
const BELOW = 'translateY(calc(100% + 90px))';
const FULL = 'translateY(0%)';
const ABOVE = 'translateY(-101%)';

/**
 * The change from one page to the next, and the ground the phone menu stands on: dark towers rise as a skyline,
 * close over the page, and leave upwards from the new one. Runs on the compositor, so a loading page cannot stall it.
 */
export default function Curtain() {
  const { lenis, menuOpen, setMenuOpen, introDone } = useSite();
  const pathname = usePathname();
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const phase = useRef<'idle' | 'menu' | 'page'>('idle');
  const covered = useRef(false);
  const rescue = useRef<ReturnType<typeof setTimeout>>(undefined);
  const seen = useRef(pathname);

  const parts = (name: string) => [...root.current!.querySelectorAll<HTMLElement>(`[data-${name}]`)].filter((el) => el.offsetParent !== null || name === 'letter');

  /** Carries on from wherever the element is now. */
  const move = (el: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
    const from = getComputedStyle(el).transform;
    el.getAnimations().forEach((animation) => animation.cancel());
    return el.animate([{ transform: from }, ...frames], { fill: 'both', ...options }).finished.catch(() => {});
  };
  const show = (on: boolean) => root.current!.toggleAttribute('data-on', on);

  const rise = async () => {
    show(true);
    await Promise.all(parts('tower').map((el, i) => move(el, [
      { transform: `translateY(${(1 - HEIGHTS[i]) * 100}%)`, offset: 0.5, easing: 'cubic-bezier(.65, 0, .2, 1)' },
      { transform: FULL },
    ], { duration: 820, delay: ORDER[i] * 34, easing: 'cubic-bezier(.16, .9, .3, 1)' })));
  };
  const drop = async () => {
    await Promise.all(parts('tower').map((el, i) => move(el, [{ transform: BELOW }], { duration: 620, delay: ORDER[i] * 26, easing: 'cubic-bezier(.7, 0, .3, 1)' })));
    if (phase.current === 'idle') show(false);
  };
  const leave = async () => {
    parts('letter').forEach((el, i) => move(el, [{ transform: 'translateY(-115%)' }], { duration: 460, delay: i * 26, easing: 'cubic-bezier(.7, 0, .84, 0)' }));
    await wait(170);
    await Promise.all(parts('tower').map((el, i) => move(el, [{ transform: ABOVE }], { duration: 900, delay: ORDER[i] * 42, easing: 'cubic-bezier(.76, 0, .18, 1)' })));
  };
  const name = (delay: number) => parts('letter').forEach((el, i) => {
    el.getAnimations().forEach((animation) => animation.cancel());
    el.animate([{ transform: 'translateY(115%)' }, { transform: FULL }], { fill: 'both', duration: 640, delay: delay + i * 48, easing: 'cubic-bezier(.16, 1, .3, 1)' });
  });

  /** Covers the page, then asks for the next one. */
  const go = useEffectEvent(async (href: string, language = false) => {
    if (phase.current === 'page') return;
    const fromMenu = phase.current === 'menu';
    phase.current = 'page';
    if (!language) router.prefetch(href);
    lenis.current?.stop();
    // the home page opens with its own film, which must stay under the towers
    root.current!.toggleAttribute('data-over', isHome(href) && !introDone);
    setMenuOpen(false);
    name(fromMenu ? 240 : 430);
    const header = setTimeout(() => photoBehindHeader('curtain', true), fromMenu ? 0 : 330);
    await (fromMenu ? wait(640) : rise());
    clearTimeout(header);
    photoBehindHeader('curtain', true);
    covered.current = true;
    // what the new page wants to animate waits for the towers to go
    gsap.globalTimeline.pause();
    if (language) {
      // another language is another document: it opens with the towers still closed (see Shell)
      sessionStorage.setItem('language', '1');
      window.location.href = href;
      return;
    }
    router.push(href);
    rescue.current = setTimeout(() => { window.location.href = href; }, 8000);
  });

  const open = useEffectEvent(async () => {
    clearTimeout(rescue.current);
    const towers = parts('tower');
    if (!covered.current) {
      // back and forward buttons: the page has already changed, so it only opens
      phase.current = 'page';
      show(true);
      towers.forEach((el) => { el.getAnimations().forEach((a) => a.cancel()); el.animate([{ transform: FULL }, { transform: FULL }], { duration: 1, fill: 'both' }); });
      name(0);
      photoBehindHeader('curtain', true);
      gsap.globalTimeline.pause();
      await wait(420);
    }
    const first = [...document.querySelectorAll<HTMLImageElement>('main img[loading="eager"]')].map((img) => img.decode().catch(() => {}));
    await Promise.all([wait(180), Promise.race([Promise.all(first), wait(900)])]);
    gsap.globalTimeline.resume();
    setTimeout(() => photoBehindHeader('curtain', false), 720);
    await leave();
    covered.current = false;
    phase.current = 'idle';
    show(false);
    root.current?.removeAttribute('data-over');
    [...parts('tower'), ...parts('letter')].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    lenis.current?.start();
  });

  // every link inside the site
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const target = (e: Event) => {
      const a = (e.target as Element).closest?.('a');
      if (!a || a.target || a.hasAttribute('download') || a.origin !== location.origin || a.pathname === location.pathname) return null;
      // the language link keeps what the address already says, such as the chosen topic
      return a.pathname + (a.search || (a.hasAttribute('data-language') ? location.search : '')) + a.hash;
    };
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const href = target(e);
      if (!href) return;
      e.preventDefault();
      const language = (e.target as Element).closest('[data-language]') !== null;
      go(href, language);
    };
    // fetched on the way to the click, so the page is ready when the towers are
    const warm = (e: Event) => { const href = target(e); if (href && !(e.target as Element).closest('[data-language]')) router.prefetch(href); };
    document.addEventListener('click', click, true);
    document.addEventListener('pointerover', warm, { passive: true });
    return () => {
      document.removeEventListener('click', click, true);
      document.removeEventListener('pointerover', warm);
    };
  }, [router]);

  useEffect(() => {
    if (seen.current === pathname) return;
    seen.current = pathname;
    if (!prefersReducedMotion()) open();
  }, [pathname]);

  /** The first page in the other language arrives behind closed towers, and opens once it has something to show. */
  const arrive = useEffectEvent(async () => {
    phase.current = 'page';
    covered.current = true;
    root.current!.setAttribute('data-over', '');
    show(true);
    [...parts('tower'), ...parts('letter')].forEach((el) => el.animate([{ transform: FULL }, { transform: FULL }], { duration: 1, fill: 'both' }));
    document.documentElement.removeAttribute('data-arrive');
    photoBehindHeader('curtain', true);
    if (isHome(pathname)) await Promise.race([loadImage(still('start', innerWidth > innerHeight ? 'w' : 'm')), wait(5000)]);
    open();
  });
  useEffect(() => {
    if (document.documentElement.hasAttribute('data-arrive')) arrive();
    // the back button can bring this page back exactly as it was left, with the towers closed
    const back = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      clearTimeout(rescue.current);
      [...parts('tower'), ...parts('letter')].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
      covered.current = false;
      phase.current = 'idle';
      show(false);
      photoBehindHeader('curtain', false);
      gsap.globalTimeline.resume();
      lenis.current?.start();
    };
    addEventListener('pageshow', back);
    return () => removeEventListener('pageshow', back);
  }, [lenis]);

  const menu = useEffectEvent((on: boolean) => {
    if (phase.current === 'page') return;
    if (on) {
      phase.current = 'menu';
      rise();
    } else if (phase.current === 'menu') {
      phase.current = 'idle';
      drop();
    }
  });
  useEffect(() => menu(menuOpen), [menuOpen]);

  return (
    <div ref={root} className={styles.curtain} aria-hidden="true">
      {HEIGHTS.map((_, i) => <div key={i} className={styles.tower} data-tower />)}
      <div className={styles.name}>
        {LETTERS.map((d) => (
          <span key={d}><svg data-letter viewBox={`${WORD.x} ${WORD.y} ${WORD.width} ${WORD.height}`} fill="currentColor"><path d={d} /></svg></span>
        ))}
      </div>
    </div>
  );
}
