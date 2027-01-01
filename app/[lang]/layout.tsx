import type { Viewport } from 'next';
import { El_Messiri } from 'next/font/google';
import type { ReactNode } from 'react';
import Arabic from '@/components/Arabic';
import Shell, { siteMetadata } from '@/components/Shell';
import { AR } from '@/lib/ar';
import { arabic } from '@/lib/voice';
import '../globals.css';

const messiri = El_Messiri({ subsets: ['arabic'], variable: '--font-messiri' });

/** The Arabic site. Every page under this folder is the English page of the same name, which asks lib/words for its text. */
export const dynamicParams = false;
export const generateStaticParams = () => [{ lang: 'ar' }];
export const metadata = siteMetadata(arabic(AR));
export const viewport: Viewport = { themeColor: '#201513' };

export default function Layout({ children }: { children: ReactNode }) {
  return <Arabic><Shell lang="ar" className={messiri.variable}>{children}</Shell></Arabic>;
}
