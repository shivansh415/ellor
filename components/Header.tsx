'use client';

import Link from './Link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { NAV } from '@/lib/content';
import { isHome, twin } from '@/lib/voice';
import { useLang } from './Lang';
import Logo from './Logo';
import { useSite } from './SiteProvider';
import styles from './Header.module.css';

const LINKS = NAV;

export default function Header() {
  const { lenis, introPlaying, menuOpen, setMenuOpen } = useSite();
  const pathname = usePathname();
  const { ar, t, to } = useLang();
  const close = () => setMenuOpen(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setMenuOpen]);

  const toStart = (e: React.MouseEvent) => {
    close();
    if (!isHome(pathname) || !lenis.current) return;
    e.preventDefault();
    lenis.current.scrollTo(0, { duration: 2.4, force: true });
  };

  return (
    <header className={styles.header} data-hidden={introPlaying || undefined} data-open={menuOpen || undefined}>
      <Link className={styles.home} href="/" prefetch={false} aria-label={t('ELLOR, home')} onClick={toStart}><Logo className={styles.logo} /></Link>
      <nav id="nav" className={styles.nav} aria-label={t('Main')}>
        {LINKS.map(([label, href], i) => (
          <Link key={href} href={href} prefetch={false} onClick={close} aria-current={pathname.startsWith(to(href)) ? 'page' : undefined} style={{ '--i': i } as React.CSSProperties}><span>{t(label)}</span></Link>
        ))}
        {/* a plain link: the whole document changes language and direction (see Curtain) */}
        <a href={twin(pathname)} onClick={(e) => { e.currentTarget.search = location.search; }} data-language hrefLang={ar ? 'en' : 'ar'} lang={ar ? 'en' : 'ar'} className={ar ? styles.english : styles.arabic} style={{ '--i': LINKS.length } as React.CSSProperties}><span>{ar ? 'English' : 'عربي'}</span></a>
      </nav>
      <Link className={`btn ${styles.cta}`} href="/book-consultation" prefetch={false} onClick={close}>{t('Book a consultation')}</Link>
      <button type="button" className={styles.toggle} aria-expanded={menuOpen} aria-controls="nav" onClick={() => setMenuOpen(!menuOpen)}>
        {t(menuOpen ? 'Close' : 'Menu')}
      </button>
    </header>
  );
}
