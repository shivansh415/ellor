import { End, PageHero, Paper } from '@/components/Blocks';
import PropertySheets from '@/components/PropertySheets';
import { seo } from '@/lib/seo';

export const generateMetadata = () => seo('Selected Dubai properties', 'A short list of Dubai properties selected by ELLOR, each with the reason it may be relevant and what to weigh against it.', '/properties');

export default function Properties() {
  return (
    <>
      <Paper>
        <PageHero title="Selected opportunities. Better reasons." intro="We do not aim to display every available property in Dubai. Each one here comes with the reason it may be relevant, and what to weigh against it." pics={['sofawall2', 'pendants', 'loungewide', 'fluted', 'living2', 'bedwide', 'salon']} shape={3} trail={[['Properties', '/properties']]} />
        <PropertySheets />
      </Paper>
      <End heading="Looking for something specific? Start with the objective." cta="Discuss an opportunity" topic="an acquisition" />
    </>
  );
}
