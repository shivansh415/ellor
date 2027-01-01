import { End, PageHero, Paper, Points, Sheets } from '@/components/Blocks';
import { seo } from '@/lib/seo';

export const generateMetadata = () => seo('Dubai property investment advisory', 'Investment and acquisition advisory in Dubai: a focused shortlist, a clear recommendation, disciplined negotiation and support after completion.', '/investment-advisory');

const STEPS = [
  ['Fewer, better options', 'We build a focused shortlist with a clear reason behind each option, and explain where the weaknesses may be.', 'living2'],
  ['Recommendation', 'We recommend the course of action that makes the most sense. When the stronger decision is to wait or walk away, that is also part of the advice.', 'shelf'],
  ['Negotiation and acquisition', 'ELLOR coordinates negotiation, transaction stages and completion with disciplined communication and clear ownership of the process.', 'study'],
  ['After acquisition', 'Completion does not end the relationship. ELLOR can continue through leasing, ownership oversight, renovation and portfolio review.', 'bedroom'],
] as const;

export default function Investment() {
  return (
    <>
      <Paper>
        <PageHero title="From opportunity to capital decision." intro="Property becomes relevant only when it serves a defined purpose. Before reviewing inventory, we establish what the client is trying to achieve." pics={['boucle', 'marble', 'beads', 'island', 'salon', 'living2', 'chandelier']} shape={3} cta="Book a private consultation" href="/book-consultation?topic=an%20acquisition" trail={[['Services', '/services'], ['Investment and acquisition', '/investment-advisory']]} />
        <Points heading="How we evaluate" pic="story-models" items={['Entry value and comparable transactions', 'Demand and buyer or tenant depth', 'Income potential and ownership economics', 'Community and location dynamics', 'Existing and future supply', 'Liquidity and resale positioning', 'Holding horizon and timing', 'Asset condition, quality and improvement potential', 'Risk factors that could weaken the intended strategy']} />
        <Sheets heading="From shortlist to ownership" items={STEPS} />
      </Paper>
      <End heading="Start with the objective." topic="an acquisition" />
    </>
  );
}
