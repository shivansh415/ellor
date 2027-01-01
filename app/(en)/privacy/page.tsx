import { blocks, PageHero, Paper } from '@/components/Blocks';
import { seo } from '@/lib/seo';
import { words } from '@/lib/words';

export const generateMetadata = async () => ({ ...(await seo('Privacy', 'How ELLOR handles the details you share through this website.', '/privacy')), robots: { index: false } });

export default async function Page() {
  const { t } = await words();
  return (
    <Paper>
      <PageHero title="Privacy" intro="ELLOR uses the details you send through this website only to answer your enquiry and arrange your consultation." trail={[['Privacy', '/privacy']]} />
      <section className={blocks.band} style={{ paddingTop: 0 }}>
        <p className={blocks.note}>{t('The full text will be published here before the site goes live.')}</p>
      </section>
    </Paper>
  );
}
