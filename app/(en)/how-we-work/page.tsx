import { End, PageHero, Paper, Points } from '@/components/Blocks';
import Steps from '@/components/Steps';
import { seo } from '@/lib/seo';

export const generateMetadata = () => seo('How we work', 'How ELLOR advises on Dubai property: understand the objective, evaluate a focused shortlist, advise, execute and review, with clear reasoning at every stage.', '/how-we-work');

const STEPS = [
  ['Understand', 'We define the intended outcome, together with capital allocation, investment horizon, lifestyle considerations and acceptable risk.', 'study'],
  ['Evaluate', 'We identify selected assets and assess each within its market context. A focused shortlist is compared on both the opportunity and the potential weaknesses.', 'shelf'],
  ['Advise', 'We translate the information into a clear recommendation, including when the stronger decision is not to proceed.', 'marble'],
  ['Execute', 'Once a decision is made, we manage negotiation, transaction coordination and completion with clear accountability at each stage.', 'island'],
  ['Review', 'After completion, we remain involved as the asset moves through ownership, leasing, enhancement, repositioning and future hold-or-sell decisions.', 'lounge'],
] as const;

export default function HowWeWork() {
  return (
    <>
      <Paper>
        <PageHero title="Clarity at every stage." intro="We begin with the investor, not the inventory. Our process makes each decision easier to understand, compare and act on, and keeps the relationship relevant after completion." pics={['tray', 'marble', 'drawers', 'wave', 'fluted', 'shelf', 'pendants']} shape={1} trail={[['How we work', '/how-we-work']]} />
        <Steps items={STEPS} mode="doors" label="How we work, step by step" />
      </Paper>
      <Points dark pic="story-report" heading="What clients should expect" items={['Fewer, better-considered options', 'Clear reasoning behind every recommendation', 'Transparent discussion of limitations and risk', 'A defined next step at every stage', 'Continuity beyond the transaction']} />
      <End heading="The right next step depends on the objective, the asset and the market." afterDark />
    </>
  );
}
