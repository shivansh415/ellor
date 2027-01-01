import { notFound } from 'next/navigation';
import { blocks, End, Facts, PageHero, Paper, Points } from '@/components/Blocks';
import { LENS, PROPERTIES } from '@/lib/content';
import { seo } from '@/lib/seo';
import { words } from '@/lib/words';

type Props = { params: Promise<{ slug: string }> };
/** textures that stand beside the property itself until its own gallery arrives */
const DETAILS = ['plaster', 'pendant', 'sofawall', 'marble'];
const small = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
const find = (slug: string) => PROPERTIES.find((property) => property.slug === slug);

export const dynamicParams = false;
export const generateStaticParams = () => PROPERTIES.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props) {
  const property = find((await params).slug);
  if (!property) return {};
  const { t } = await words();
  return seo(`${t(property.name)}${t(',')} ${t('Dubai')}`, `${t(property.why)} ${t(property.weigh)} ${t('Discuss this property with an ELLOR advisor.')}`, `/properties/${property.slug}`, `/img/v1/${property.pic}.webp`);
}

export default async function Property({ params }: Props) {
  const { t } = await words();
  const property = find((await params).slug);
  if (!property) notFound();
  return (
    <>
      <Paper>
        <PageHero title={property.name} intro="Community, Dubai. Price on request. A short, specific description of what differentiates the asset goes here." pics={[...DETAILS, property.pic, 'column', 'fluted']} shape={1} cta="Discuss this property with an advisor" href="/book-consultation?topic=an%20acquisition" trail={[['Properties', '/properties'], [property.name, `/properties/${property.slug}`]]} />
        <section className={blocks.band}>
          <p className={blocks.note} style={{ marginBottom: 14 }}>{t('Why it deserves consideration')}</p>
          <h2 className={blocks.say} data-read>{t(property.why)}</h2>
          <div className={blocks.prose} data-fade><p>{t('What to weigh against it')}: {small(t(property.weigh))}</p></div>
        </section>
        <section className={blocks.band} data-sand>
          <Facts items={[['Entry price', 'On request'], ['Property type', property.type], ['Size', 'To be confirmed'], ['Handover', 'To be confirmed'], ['Service charge', 'To be confirmed'], ['Strategy', property.objective]]} />
        </section>
        <Points heading="The investment lens" pic="story-inspect" items={LENS.map(([name, text]) => `${t(name)}: ${small(t(text))}`)} />
      </Paper>
      <End heading="Every property has trade-offs. Let us talk through these." cta="Discuss this property" topic="an acquisition" />
    </>
  );
}
