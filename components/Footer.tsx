import { words } from '@/lib/words';
import Link from './Link';
import { BOOK, NAV, SERVICES } from '@/lib/content';
import { LETTERS, WORD } from '@/lib/wordmark';
import styles from './Footer.module.css';

export default async function Footer() {
  const { t } = await words();
  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <p className={styles.about}>{t('ELLOR is a Dubai-based real estate advisory, brokerage and asset services company built around long-term property decisions.')}</p>
        <nav aria-label={t('Services')}>
          <h2>{t('Services')}</h2>
          {SERVICES.map((service) => <Link key={service.slug} href={`/${service.slug}`} prefetch={false}>{t(service.name)}</Link>)}
        </nav>
        <nav aria-label={t('Company')}>
          <h2>ELLOR</h2>
          {NAV.map(([label, href]) => <Link key={href} href={href} prefetch={false}>{t(label)}</Link>)}
          <Link href={BOOK} prefetch={false}>{t('Book a consultation')}</Link>
        </nav>
      </div>
      <svg className={styles.word} viewBox={`${WORD.x} ${WORD.y} ${WORD.width} ${WORD.height}`} fill="currentColor" role="img" aria-label="ELLOR">
        {LETTERS.map((d) => <path key={d} d={d} />)}
      </svg>
      <div className={styles.base}>
        <span>© {new Date().getFullYear()} {t('ELLOR, Dubai')}</span>
        <span><Link href="/privacy" prefetch={false}>{t('Privacy')}</Link><Link href="/terms" prefetch={false}>{t('Terms')}</Link></span>
      </div>
    </footer>
  );
}
