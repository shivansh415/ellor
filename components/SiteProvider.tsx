'use client';

import Lenis from 'lenis';
import { usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap';
import { isHome } from '@/lib/voice';

type Site = {
  /** null when the visitor prefers reduced motion */
  lenis: RefObject<Lenis | null>;
  /** true while the opening covers the home page */
  introPlaying: boolean;
  introDone: boolean;
  finishIntro: () => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
};

const SiteContext = createContext<Site | null>(null);

export function useSite() {
  const site = useContext(SiteContext);
  if (!site) throw new Error('useSite must be used inside SiteProvider');
  return site;
}

/** Smooth scroll, and the few bits of state the header and the hero share. */
export default function SiteProvider({ children }: { children: ReactNode }) {
  const lenis = useRef<Lenis | null>(null);
  const [introDone, setIntroDone] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const introPlaying = isHome(pathname) && !introDone;
  // after a change of language the opening has already been seen
  useLayoutEffect(() => { if (document.documentElement.hasAttribute('data-arrive')) setIntroDone(true); }, []);
  const locked = introPlaying || menuOpen;

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const instance = new Lenis({ lerp: 0.1 });
    const tick = (time: number) => instance.raf(time * 1000);
    lenis.current = instance;
    instance.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
      lenis.current = null;
    };
  }, []);

  useEffect(() => {
    if (locked) lenis.current?.stop();
    else lenis.current?.start();
  }, [locked]);

  const site = useMemo<Site>(
    () => ({ lenis, introPlaying, introDone, finishIntro: () => setIntroDone(true), menuOpen, setMenuOpen }),
    [introPlaying, introDone, menuOpen],
  );
  return <SiteContext value={site}>{children}</SiteContext>;
}
