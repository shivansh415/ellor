import type { Metadata } from 'next';
import { SITE } from './content';
import { words } from './words';

/** Title, description, canonical address and share card for one page. */
export async function seo(title: string, description: string, path: string, image = '/og.jpg'): Promise<Metadata> {
  const { ar, t, to } = await words();
  title = t(title);
  description = t(description);
  return {
    title,
    description,
    alternates: { canonical: to(path), languages: { en: path, ar: `/ar${path}`, 'x-default': path } },
    openGraph: { title: `${title} | ELLOR`, description, url: to(path), siteName: 'ELLOR', type: 'website', locale: ar ? 'ar_AE' : 'en_AE', images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title: `${title} | ELLOR`, description, images: [image] },
  };
}

export const ORGANISATION = {
  '@context': 'https://schema.org',
  '@type': 'RealEstateAgent',
  name: 'ELLOR',
  url: SITE,
  logo: `${SITE}/icon.svg`,
  image: `${SITE}/og.jpg`,
  slogan: 'Property with perspective.',
  description: 'Premium real estate advisory, brokerage and asset management in Dubai.',
  address: { '@type': 'PostalAddress', addressLocality: 'Dubai', addressCountry: 'AE' },
  areaServed: { '@type': 'City', name: 'Dubai' },
  knowsAbout: ['Real estate investment advisory', 'Property brokerage', 'Asset management', 'Property renovation'],
};

export const crumbs = (trail: string[][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })),
});
