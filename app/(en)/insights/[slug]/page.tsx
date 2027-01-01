import { notFound } from 'next/navigation';
import { End, PageHero, Paper, Widen } from '@/components/Blocks';
import JsonLd from '@/components/JsonLd';
import { ARTICLE_SLUG, ARTICLES, img, SITE } from '@/lib/content';
import { seo } from '@/lib/seo';
import { words } from '@/lib/words';
import styles from '../insights.module.css';

type Props = { params: Promise<{ slug: string }> };
const [title, category, pic] = ARTICLES[0];
const summary = 'Renovation can transform a property. It can also absorb capital without strengthening the asset. How to tell which improvements are worth making.';

export const dynamicParams = false;
export const generateStaticParams = () => [{ slug: ARTICLE_SLUG }];
export async function generateMetadata() {
  const page = await seo(title, summary, `/insights/${ARTICLE_SLUG}`, `/img/v1/${pic}.webp`);
  return { ...page, openGraph: { ...page.openGraph, type: 'article' } };
}

export default async function Article({ params }: Props) {
  const { t, to } = await words();
  if ((await params).slug !== ARTICLE_SLUG) notFound();
  return (
    <>
      <Paper>
        <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Article', headline: t(title), description: t(summary), image: `${SITE}${img(pic)}`, articleSection: t(category), author: { '@type': 'Organization', name: 'ELLOR' }, publisher: { '@type': 'Organization', name: 'ELLOR' }, mainEntityOfPage: `${SITE}${to(`/insights/${ARTICLE_SLUG}`)}` }} />
        <PageHero title={title} intro={`${t(category)}. ${t('Sample article for layout.')}`} trail={[['Insights', '/insights'], [title, `/insights/${ARTICLE_SLUG}`]]} />
        <Widen pic={pic} alt="A designer and a homeowner choosing marble and walnut samples in a room under renovation." />
        <article className={styles.article}>
          <p>{t('Renovation can transform a property. It can also absorb capital without strengthening the asset.')}</p>
          <h2>{t('Start with who it is for')}</h2>
          <p>{t('A home improved for its owner, for a tenant and for resale are three different projects. The same budget is spent in different places, because each person notices different things first.')}</p>
          <h2>{t('Fix what holds the room back')}</h2>
          <p>{t('Often it is not the whole room. It may be flat light, too many finishes, or storage in the wrong place. Naming the weakness keeps the scope disciplined and the decisions easier.')}</p>
          <p>{t('Material changes that last, such as stone, joinery and lighting, tend to matter more than decoration that dates.')}</p>
          <h2>{t('Know when to stop')}</h2>
          <p>{t('If an improvement does not change how the property works, who it suits or how it compares with its neighbours, it may be better left alone.')}</p>
        </article>
      </Paper>
      <End heading="Thinking about improving a property?" cta="Discuss your property" topic="a renovation" />
    </>
  );
}
