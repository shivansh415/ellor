import { End, PageHero, Paper } from '@/components/Blocks';
import Steps from '@/components/Steps';
import { seo } from '@/lib/seo';

export const generateMetadata = () => seo('Sell property in Dubai', 'Sales and representation for premium Dubai property: asset assessment, pricing against comparables, buyer profile, relevant visibility and disciplined negotiation.', '/sell-property-dubai');

const STEPS = [
  ['Asset assessment', 'We begin with the property itself: condition, attributes, competitive context and any factors that may strengthen or weaken its position.', 'island'],
  ['Pricing and comparables', 'Pricing should be informed by current market context, relevant comparables and competing supply, not by a headline number alone.', 'marble'],
  ['Buyer profile', 'We define who is most likely to value the property and which attributes matter to that audience.', 'ottoman'],
  ['Relevant visibility', 'Visibility to the right audience, through the right channels, is more valuable than noise.', 'fluted'],
  ['Negotiation and transaction', 'Offers and transaction stages are managed with discipline, so short-term pressure does not unnecessarily weaken the outcome.', 'lounge'],
] as const;

export default function Sales() {
  return (
    <>
      <Paper>
        <PageHero title="Position the asset before marketing it." intro="Selling a premium property requires more than exposure. It requires understanding what the asset represents, who is most likely to value it and how it should be positioned." pics={['beads', 'ottoman', 'sconce', 'vanityrib', 'island', 'chandelier', 'dressing']} shape={1} cta="Request a property assessment" href="/book-consultation?topic=selling%20a%20property" trail={[['Services', '/services'], ['Sales and representation', '/sell-property-dubai']]} />
        <Steps items={STEPS} mode="doors" flip label="How we sell a property" />
      </Paper>
      <End heading="Know what the asset represents before it reaches the market." cta="Request a property assessment" topic="selling a property" />
    </>
  );
}
