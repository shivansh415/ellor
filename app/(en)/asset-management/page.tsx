import { End, PageHero, Paper } from '@/components/Blocks';
import { Abroad } from '@/components/HomeSections';
import Steps from '@/components/Steps';
import { seo } from '@/lib/seo';

export const generateMetadata = () => seo('Property asset management in Dubai', 'Asset management for Dubai property owners, including those abroad: leasing, ownership oversight, owner reporting, enhancement and portfolio review.', '/asset-management');

const STEPS = [
  ['Leasing', 'Support with rental positioning, tenant requirements, coordination and the decisions that affect how the property performs during occupancy.', 'living'],
  ['Ownership oversight', 'Coordination around property condition, maintenance requirements, service providers and readiness.', 'drawers'],
  ['Owner reporting', 'Clear communication keeps owners informed about the condition, requirements and next decisions around their property.', 'study'],
  ['Enhancement', 'When the property would benefit from improvement, we help define whether renovation or functional upgrades support the ownership objective.', 'bluebath'],
  ['Portfolio review', 'We periodically review whether the stronger decision is to hold, improve, reposition or sell.', 'lounge'],
] as const;

export default function AssetManagement() {
  return (
    <>
      <Paper>
        <PageHero title="Ownership requires continuity." intro="Acquiring the property is often the beginning of a longer relationship. As the asset moves through leasing, maintenance and enhancement, the owner should retain visibility and control." pics={['pendant', 'sofawall', 'plaster', 'mirror', 'bedwide', 'living', 'bluebath']} shape={2} cta="Discuss your portfolio" href="/book-consultation?topic=an%20existing%20portfolio" trail={[['Services', '/services'], ['Asset management', '/asset-management']]} />
        <Steps items={STEPS} mode="blinds" flip label="How we look after a property" />
      </Paper>
      <Abroad />
      <End heading="One point of oversight in Dubai, wherever you are." cta="Discuss your portfolio" topic="an existing portfolio" afterDark />
    </>
  );
}
