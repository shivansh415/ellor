import type { Metadata } from 'next';
import { El_Messiri, Inter } from 'next/font/google';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { LAUNCHED, SITE } from '@/lib/content';
import { ORGANISATION } from '@/lib/seo';
import type { Voice } from '@/lib/voice';
import Curtain from './Curtain';
import Footer from './Footer';
import Header from './Header';
import JsonLd from './JsonLd';
import Motion from './Motion';
import SiteProvider from './SiteProvider';

// the heading face is kept in the project, so it never depends on Google being reachable
const arvo = localFont({ src: '../app/fonts/arvo.woff2', weight: '400', variable: '--font-arvo' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const messiri = El_Messiri({ subsets: ['arabic'], variable: '--font-messiri', preload: false });

export const siteMetadata = ({ ar, t, to }: Voice): Metadata => {
  const title = `ELLOR | ${t('Property with perspective')}`;
  return {
    metadataBase: new URL(LAUNCHED || !process.env.VERCEL_PROJECT_PRODUCTION_URL ? SITE : `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`),
    alternates: { canonical: to('/'), languages: { en: '/', ar: '/ar', 'x-default': '/' } },
    openGraph: { title, description: t('Premium real estate advisory, brokerage and asset management in Dubai.'), url: to('/'), siteName: 'ELLOR', type: 'website', locale: ar ? 'ar_AE' : 'en_AE', images: [{ url: '/og.jpg', width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image' },
    // the client preview stays out of Google; set ELLOR_LAUNCHED=1 on the real domain
    robots: { index: LAUNCHED, follow: LAUNCHED },
    title: { default: title, template: '%s | ELLOR' },
    description: t('Premium real estate advisory, brokerage and asset management in Dubai, for investors, owners and buyers who expect a clear reason behind every property decision.'),
  };
};

/** Keeps the towers of Curtain closed while the page in the other language loads. They open by themselves if nothing else does. */
const ARRIVE = `try{if(sessionStorage.getItem('language')){sessionStorage.removeItem('language');var d=document.documentElement;d.setAttribute('data-arrive','');setTimeout(function(){d.removeAttribute('data-arrive')},9000)}}catch(e){}`;

/** The document around every page, in either language. */
export default function Shell({ lang, className = '', children }: { lang: 'en' | 'ar'; className?: string; children: ReactNode }) {
  return (
    <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} className={`${arvo.variable} ${inter.variable} ${className || messiri.variable}`} suppressHydrationWarning>
      {/* browser extensions such as ColorZilla add attributes to body before React starts */}
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: ARRIVE }} />
        <SiteProvider>
          <Curtain />
          <Header />
          <main>{children}</main>
          <Footer />
          <Motion />
          <JsonLd data={ORGANISATION} />
        </SiteProvider>
      </body>
    </html>
  );
}
