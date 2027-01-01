'use client';

import type { ReactNode } from 'react';
import { AR } from '@/lib/ar';
import { arabic } from '@/lib/voice';
import { Lang } from './Lang';

const voice = arabic(AR);

/** Wraps the Arabic site only, so English visitors never download the Arabic text. */
export default function Arabic({ children }: { children: ReactNode }) {
  return <Lang value={voice}>{children}</Lang>;
}
