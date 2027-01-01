import type { MetadataRoute } from 'next';
import { LAUNCHED, SITE } from '@/lib/content';

export default function robots(): MetadataRoute.Robots {
  if (!LAUNCHED) return { rules: { userAgent: '*', disallow: '/' } };
  return { rules: { userAgent: '*', allow: '/', disallow: '/api/' }, sitemap: `${SITE}/sitemap.xml` };
}
