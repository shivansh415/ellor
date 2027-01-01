import { lang } from 'next/root-params';
import { AR } from './ar';
import { arabic, english } from './voice';

const spoken = arabic(AR);

/** For server components and page titles. Client components use useLang(). */
export const words = async () => ((await lang()) === 'ar' ? spoken : english);
