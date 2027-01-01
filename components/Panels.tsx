'use client';

import { useLang } from './Lang';
import Link from './Link';
import { useState } from 'react';
import { SERVICES } from '@/lib/content';
import Pic from './Pic';
import styles from './Panels.module.css';

/** Four tall rooms side by side. The one you point at opens wide and answers its question; on a touch screen they stack like cards. */
export default function Panels() {
  const { t } = useLang();
  const [open, setOpen] = useState(0);
  return (
    <section className={styles.section} aria-label={t('Our four services')}>
      {SERVICES.map((service, i) => (
        <Link
          key={service.slug} className={styles.panel} href={`/${service.slug}`} prefetch={false} data-open={open === i || undefined}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)} onFocus={() => setOpen(i)}
        >
          <Pic name={service.pic} sizes="(max-width: 1100px) 100vw, 60vw" />
          <span className={styles.words}>
            <h2>{t(service.name)}</h2>
            <span className={styles.more}>
              <span className={styles.question}>{t(service.question)}</span>
              <span className={styles.text}>{t(service.text)}</span>
              <span className="link">{t('See how it works')}</span>
            </span>
          </span>
        </Link>
      ))}
    </section>
  );
}
