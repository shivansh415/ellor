'use client';

import { createContext, useContext } from 'react';
import { english } from '@/lib/voice';

/** English unless the page sits inside <Arabic>. */
export const Lang = createContext(english);
export const useLang = () => useContext(Lang);
