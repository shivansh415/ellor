import type { Viewport } from 'next';
import type { ReactNode } from 'react';
import Shell, { siteMetadata } from '@/components/Shell';
import { english } from '@/lib/voice';
import '../globals.css';

export const metadata = siteMetadata(english);
export const viewport: Viewport = { themeColor: '#201513' };

export default function Layout({ children }: { children: ReactNode }) {
  return <Shell lang="en">{children}</Shell>;
}
