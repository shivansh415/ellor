'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap';
import { paperBehindHeader, photoBehindHeader } from '@/lib/paper';
import { isHome } from '@/lib/voice';
import { useSite } from './SiteProvider';

/** Splits a heading into words that rise out of a mask. Screen readers keep the sentence. */
function words(el: HTMLElement) {
  if (el.dataset.split) return [...el.querySelectorAll<HTMLElement>('i > i')];
  const text = el.textContent ?? '';
  el.dataset.split = '1';
  el.setAttribute('aria-label', text);
  el.textContent = '';
  return text.split(/\s+/).filter(Boolean).map((word) => {
    const mask = document.createElement('i');
    const inner = document.createElement('i');
    mask.setAttribute('aria-hidden', 'true');
    mask.className = 'word';
    inner.textContent = word;
    mask.append(inner);
    el.append(mask, ' ');
    return inner;
  });
}

/**
 * The quiet motion every page shares, driven by attributes:
 * data-rise (headings), data-fade, data-stagger (children), data-img (a picture uncovers), data-par="0.2" (drifts), data-light (header turns dark over it).
 */
export default function Motion() {
  const pathname = usePathname();
  const { lenis } = useSite();

  useEffect(() => {
    lenis.current?.scrollTo(0, { immediate: true, force: true });
    const still = prefersReducedMotion();
    const lights: string[] = [];
    const photos: string[] = [];
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-light]').forEach((el, i) => {
        const id = `light-${i}`;
        lights.push(id);
        ScrollTrigger.create({ trigger: el, start: 'top 40px', end: 'bottom 40px', onToggle: (self) => paperBehindHeader(id, self.isActive) });
      });
      const opening = isHome(pathname) ? document.querySelector('main > section') : null;
      ScrollTrigger.create({ trigger: opening ?? document.body, start: opening ? 'bottom 90px' : 24, end: () => ScrollTrigger.maxScroll(window) + 1000, onToggle: (self) => document.documentElement.toggleAttribute('data-bar', self.isActive) });
      if (still) return;
      const once = (trigger: Element, start = 'top 86%') => ({ trigger, start, once: true });
      gsap.utils.toArray<HTMLElement>('[data-rise]').forEach((el) => {
        gsap.from(words(el), { yPercent: 115, duration: 1.1, stagger: 0.045, ease: 'expo.out', scrollTrigger: once(el) });
      });
      gsap.utils.toArray<HTMLElement>('[data-fade]').forEach((el) => {
        gsap.from(el, { autoAlpha: 0, y: 28, duration: 1.1, ease: 'power3.out', scrollTrigger: once(el) });
      });
      gsap.utils.toArray<HTMLElement>('[data-stagger]').forEach((el) => {
        gsap.from(el.children, { autoAlpha: 0, y: 34, duration: 1, stagger: 0.09, ease: 'power3.out', scrollTrigger: once(el) });
      });
      gsap.utils.toArray<HTMLElement>('[data-img]').forEach((el) => {
        gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: once(el, 'top 92%') });
        const inner = el.querySelector('img');
        if (inner) gsap.fromTo(inner, { scale: 1.3 }, { scale: 1, duration: 2, ease: 'expo.out', scrollTrigger: once(el, 'top 92%') });
      });
      // lines of a list ink in one by one as they are reached
      gsap.utils.toArray<HTMLElement>('[data-ink]').forEach((el) => {
        ([...el.children] as HTMLElement[]).forEach((line) => {
          gsap.fromTo(line, { opacity: 0.2, '--line': 0 }, { opacity: 1, '--line': 1, ease: 'none', scrollTrigger: { trigger: line, start: 'top 88%', end: 'top 58%', scrub: 0.4 } });
        });
      });
      // a picture uncovers while the list beside it is read
      gsap.utils.toArray<HTMLElement>('[data-uncover]').forEach((el) => {
        gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: innerWidth > 860 ? { trigger: el.closest('section'), start: 'top 70%', end: 'top -10%', scrub: 0.5 } : { trigger: el, start: 'top 98%', end: 'top 55%', scrub: 0.4 } });
      });
      // a sheet steps back a little as the next one covers it
      gsap.utils.toArray<HTMLElement>('[data-sheet]').forEach((el, i, all) => {
        if (i < all.length - 1) gsap.to(el, { scale: 0.94, ease: 'none', scrollTrigger: { trigger: all[i + 1], start: 'top bottom', end: 'top 100px', scrub: true } });
      });
      gsap.utils.toArray<HTMLElement>('[data-widen]').forEach((el, i) => {
        const id = `widen-${i}`;
        photos.push(id);
        gsap.fromTo(el, { '--w': 0 }, { '--w': 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 45%', end: 'bottom bottom', scrub: 0.4 } });
        ScrollTrigger.create({ trigger: el, start: () => `top+=${el.offsetHeight - innerHeight * 1.08} top`, end: 'bottom 50px', onToggle: (self) => photoBehindHeader(id, self.isActive) });
      });
      gsap.utils.toArray<HTMLElement>('[data-dusk]').forEach((el) => {
        gsap.fromTo(el, { '--b': 0 }, { '--b': 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 96%', end: 'bottom 48%', scrub: 0.3 } });
      });
      gsap.utils.toArray<HTMLElement>('[data-par]').forEach((el) => {
        const amount = Number(el.dataset.par) * 100;
        gsap.fromTo(el, { yPercent: amount }, { yPercent: -amount, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      gsap.utils.toArray<HTMLElement>('[data-read]').forEach((el) => {
        gsap.fromTo(words(el), { opacity: 0.16 }, { opacity: 1, stagger: 0.4, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 45%', scrub: 0.5 } });
      });
    });
    const refresh = setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => {
      clearTimeout(refresh);
      ctx.revert();
      document.documentElement.removeAttribute('data-bar');
      photos.forEach((id) => photoBehindHeader(id, false));
      lights.forEach((id) => paperBehindHeader(id, false));
    };
  }, [pathname, lenis]);

  return null;
}
