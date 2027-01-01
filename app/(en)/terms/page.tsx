import { blocks, PageHero, Paper } from '@/components/Blocks';
import { seo } from '@/lib/seo';
import { words } from '@/lib/words';

export const generateMetadata = async () => ({ ...(await seo('Terms', 'The terms that apply to using the ELLOR website.', '/terms')), robots: { index: false } });

export default async function Page() {
  const { t } = await words();
  return (
    <Paper>
      <PageHero title="Terms" intro="The information on this website is general and is not investment, legal or financial advice." trail={[['Terms', '/terms']]} />
      <section className={blocks.band} style={{ paddingTop: 0 }}>
        <p className={blocks.note}>{t('The full text will be published here before the site goes live.')}</p>
      </section>
    </Paper>
  );
}
