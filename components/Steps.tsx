'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { photoBehindHeader } from '@/lib/paper';
import { useLang } from './Lang';
import Pic from './Pic';
import { useSite } from './SiteProvider';
import styles from './Steps.module.css';

type Items = readonly (readonly [string, string, string])[];
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * A process held on screen while you scroll. Between two steps the photograph parts like double doors, or turns like blinds,
 * and shows the next room. The names along the foot jump to a step.
 */
export default function Steps({ items, mode = 'doors', flip, label }: { items: Items; mode?: 'doors' | 'blinds'; flip?: boolean; label: string }) {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null);
  const { lenis } = useSite();
  const last = items.length - 1;

  useEffect(() => {
    const section = root.current!;
    const rooms = [...section.querySelectorAll<HTMLElement>('[data-room]')];
    const texts = [...section.querySelectorAll<HTMLElement>('[data-text]')];
    const tabs = [...section.querySelectorAll<HTMLElement>('[data-tab]')];
    const still = prefersReducedMotion();
    const state = { t: 0 };
    let shown = -1;
    const draw = () => {
      const at = state.t * last;
      const now = Math.round(at);
      rooms.forEach((room, i) => {
        // doors: this room opens to show the next one. blinds: this room turns in over the one before
        const raw = mode === 'doors' ? at - i : at - i + 1;
        const p = still ? Number(raw >= 0.5) : smooth(clamp((raw - 0.22) / 0.56));
        const before = mode === 'doors' ? smooth(clamp((at - i + 1 - 0.22) / 0.56)) : 1;
        room.style.setProperty('--p', p.toFixed(4));
        room.style.setProperty('--in', (i ? before : 1).toFixed(4));
        room.style.visibility = mode === 'doors' ? (p < 1 && at > i - 1 ? 'visible' : 'hidden') : (i === 0 || p > 0 ? 'visible' : 'hidden');
        room.toggleAttribute('data-full', mode === 'blinds' && (i === 0 || p === 1));
      });
      tabs.forEach((tab, i) => tab.style.setProperty('--f', clamp(at - i + 0.5).toFixed(3)));
      if (now === shown) return;
      shown = now;
      [...texts, ...tabs].forEach((el) => el.toggleAttribute('data-on', Number(el.dataset.text ?? el.dataset.tab) === now));
    };
    // the last step is a page like any other, so it stays; the first door needs no wait
    const tween = gsap.fromTo(state, { t: 0 }, { t: 1, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: still ? true : 0.5 } });
    const phone = matchMedia('(max-width: 860px) and (orientation: portrait)');
    const head = gsap.to({}, { scrollTrigger: { trigger: section, start: 'top 40px', end: 'bottom 40px', onToggle: (self) => photoBehindHeader('steps', self.isActive && phone.matches) } });
    draw();
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      head.scrollTrigger?.kill();
      head.kill();
      photoBehindHeader('steps', false);
    };
  }, [last, mode]);

  const jump = (i: number) => {
    const section = root.current!;
    const top = section.getBoundingClientRect().top + scrollY + ((section.offsetHeight - innerHeight) * i) / last;
    if (lenis.current) lenis.current.scrollTo(top, { duration: 1.4 });
    else scrollTo(0, top);
  };

  return (
    <section ref={root} className={styles.section} data-mode={mode} data-flip={flip || undefined} style={{ '--n': items.length } as CSSProperties} aria-label={t(label)}>
      <div className={styles.pin}>
        <div className={styles.stage} aria-hidden="true">
          {items.map(([title, , pic], i) => (
            <div key={title} className={styles.room} data-room style={{ zIndex: mode === 'doors' ? items.length - i : i }}>
              {mode === 'doors' ? <><span><Pic name={pic} /></span><span><Pic name={pic} /></span></> : <Pic name={pic} />}
            </div>
          ))}
        </div>
        <ol className={styles.texts}>
          {items.map(([title, text], i) => (
            <li key={title} data-text={i} data-on={i === 0 || undefined}>
              <span className={styles.count}>{t('Step')} {i + 1} {t('of')} {items.length}</span>
              <h2><i>{t(title)}</i></h2>
              <p>{t(text)}</p>
            </li>
          ))}
        </ol>
        <div className={styles.tabs}>
          {items.map(([title], i) => (
            <button key={title} type="button" data-tab={i} data-on={i === 0 || undefined} onClick={() => jump(i)}><span>{t(title)}</span></button>
          ))}
        </div>
      </div>
    </section>
  );
}
