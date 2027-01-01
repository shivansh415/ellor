import { PageHero, Paper } from '@/components/Blocks';
import { Closing } from '@/components/HomeSections';
import Stories from '@/components/Stories';
import { seo } from '@/lib/seo';

export const generateMetadata = () => seo('Dubai property insights', 'ELLOR Insights helps investors and owners understand the factors behind better property decisions, from acquisition and ownership to renovation and future positioning.', '/insights');

export default function Insights() {
  return (
    <>
      <Paper>
        <PageHero title="Market perspective." intro="ELLOR Insights helps investors and owners understand the factors behind better property decisions, from acquisition and ownership to renovation and future positioning." pics={['story-courtyard@52', 'story-shutters@30', 'story-lobby@36', 'story-models@50', 'story-keys@52', 'story-report', 'story-terrace@38']} shape={0} trail={[['Insights', '/insights']]} />
        <Stories />
      </Paper>
      <Closing />
    </>
  );
}
