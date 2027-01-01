import { End, PageHero, Paper } from '@/components/Blocks';
import Panels from '@/components/Panels';
import { seo } from '@/lib/seo';

export const generateMetadata = () => seo('Real estate services in Dubai', 'Investment and acquisition, asset management, sales and representation, and enhancement and renovation: one connected relationship across the property lifecycle.', '/services');

export default function Services() {
  return (
    <>
      <Paper>
        <PageHero title="One relationship across the lifecycle." intro="Advisory, transaction support, ownership oversight and property enhancement in one connected relationship. The service used at any moment depends on what the asset and the client require next." pics={['sofawall2', 'sconce', 'drawers', 'bedroom', 'marblebath', 'dressing', 'salon']} shape={2} trail={[['Services', '/services']]} />
      </Paper>
      <Panels />
      <End heading="The service may change as the property changes. The relationship does not have to." afterDark />
    </>
  );
}
