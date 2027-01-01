'use client';

import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from '@/lib/gsap';
import { useLang } from './Lang';
import Pic from './Pic';
import styles from './Standard.module.css';

/** Large words in a column. The one in the middle of the screen, or under the pointer, lights up and says what it means. */
export default function Standard({ heading, items }: { heading: string; items: readonly (readonly [string, string, string])[] }) {
  const { t } = useLang();
  const list = useRef<HTMLUListElement>(null);
  const [on, setOn] = useState(0);

  useEffect(() => {
    const triggers = [...list.current!.children].map((row, i) =>
      ScrollTrigger.create({ trigger: row, start: 'top 55%', end: 'bottom 55%', onToggle: (self) => self.isActive && setOn(i) }));
    return () => triggers.forEach((trigger) => trigger.kill());
  }, []);

  return (
    <section className={styles.section}>
      <div className={styles.side}>
        <h2 data-rise>{t(heading)}</h2>
        <div className={styles.frame} aria-hidden="true">
          {items.map(([name, , pic], i) => <span key={name} data-on={i <= on || undefined}><Pic name={pic} sizes="28vw" /></span>)}
        </div>
      </div>
      <ul ref={list}>
        {items.map(([name, text], i) => (
          <li key={name} data-on={i === on || undefined} onPointerEnter={(e) => e.pointerType === 'mouse' && setOn(i)}>
            <h3>{t(name)}</h3>
            <p>{t(text)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
