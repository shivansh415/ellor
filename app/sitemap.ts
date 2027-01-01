import type { MetadataRoute } from 'next';
import { ARTICLE_SLUG, PROPERTIES, SERVICES, SITE } from '@/lib/content';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['', '/about', '/how-we-work', '/services', ...SERVICES.map((s) => `/${s.slug}`), '/properties', ...PROPERTIES.map((p) => `/properties/${p.slug}`), '/insights', `/insights/${ARTICLE_SLUG}`, '/book-consultation'];
  return paths.flatMap((path) => ['', '/ar'].map((language) => ({ url: `${SITE}${language}${path}`, alternates: { languages: { en: `${SITE}${path}`, ar: `${SITE}/ar${path}` } }, changeFrequency: path === '' || path === '/insights' ? 'weekly' as const : 'monthly' as const, priority: path === '' ? 1 : path.split('/').length > 2 ? 0.6 : 0.8 })));
}
