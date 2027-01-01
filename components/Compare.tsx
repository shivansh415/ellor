'use client';

import { useState } from 'react';
import { img } from '@/lib/content';
import { useLang } from './Lang';
import styles from './Compare.module.css';

/** Two photographs of the same room. The slider (mouse, touch or arrow keys) moves the line between them. */
export default function Compare({ before, after, beforeAlt, afterAlt }: { before: string; after: string; beforeAlt: string; afterAlt: string }) {
  const { t } = useLang();
  const [at, setAt] = useState(50);
  return (
    <div className={styles.compare} style={{ '--at': `${at}%` } as React.CSSProperties} data-img>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={img(after)} alt={t(afterAlt)} loading="lazy" decoding="async" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.before} src={img(before)} alt={t(beforeAlt)} loading="lazy" decoding="async" />
      <span className={styles.label}>{t('Before')}</span>
      <span className={styles.label} data-after>{t('After')}</span>
      <span className={styles.handle} aria-hidden="true" />
      <input type="range" min={0} max={100} value={at} onChange={(e) => setAt(Number(e.target.value))} aria-label={t('Show more of the before or the after photograph')} />
    </div>
  );
}
