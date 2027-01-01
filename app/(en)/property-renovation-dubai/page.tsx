import { blocks, End, Facts, PageHero, Paper, Sheets } from '@/components/Blocks';
import Compare from '@/components/Compare';
import Film from '@/components/Film';
import { PRIOR_WORK } from '@/lib/content';
import { seo } from '@/lib/seo';
import { words } from '@/lib/words';

export const generateMetadata = () => seo('Property renovation in Dubai', 'Enhancement and renovation for Dubai property, led by one question: what should improve, and why? See real before-and-after work by the ELLOR team.', '/property-renovation-dubai', '/img/v1/shower-after.webp');

const STEPS = [
  ['Assess', 'Review the property’s current condition, functionality, weaknesses, specification and position relative to comparable assets.', 'wall-before'],
  ['Define the objective', 'Private use, rental demand, resale, long-term ownership or repositioning? The answer changes the design and investment priorities.', 'study'],
  ['Design', 'Translate the objective into a focused design and specification approach, prioritising the changes that matter most.', 'plaster'],
  ['Execute', 'Coordinate the approved scope with selected specialists and maintain clarity around decisions, materials and quality.', 'column'],
  ['Reposition', 'The property returns to the market, or to the owner, with a clearer purpose and stronger functionality.', 'wall-after'],
] as const;

export default async function Renovation() {
  const { t } = await words();
  return (
    <>
      <Paper>
        <PageHero title="Improve with a reason." intro="Renovation can transform a property. It can also absorb capital without strengthening the asset. So we start with one question: what should improve, and why?" pics={['wave', 'wc', 'marblewall', 'loungewide', 'vanity', 'marblebath', 'bluebath']} shape={0} cta="Discuss your property" href="/book-consultation?topic=a%20renovation" trail={[['Services', '/services'], ['Enhancement and renovation', '/property-renovation-dubai']]} />
      </Paper>
      <Film heading="From tired to repositioned." more={false} />
      <Paper>
        <section className={blocks.band}>
          <h2 className={blocks.h2} data-rise>{t('One bathroom, opened up.')}</h2>
          <div className={blocks.prose} data-fade>
            <p>{t('A tub and curtain gave way to a walk-in shower in dark stone, with light set into the niche and the ceiling. Drag the handle to compare the two photographs.')}</p>
          </div>
          <Compare before="shower-before" after="shower-after" beforeAlt="The old bathroom: a tub with a shower curtain and small beige tiles." afterAlt="The new bathroom: a walk-in shower in dark stone with a lit niche." />
          <p className={blocks.note}>{t('Real photographs.')} {t(PRIOR_WORK)}</p>
        </section>
        <section className={blocks.band} data-sand>
          <h2 className={blocks.h2} data-rise style={{ marginBottom: 'clamp(30px, 6vh, 70px)' }}>{t('What changed, and why')}</h2>
          <Facts items={[['Property type', 'Private villa, guest bathroom'], ['Objective', 'To be confirmed by ELLOR'], ['Scope', 'Wall and floor finishes, vanity, mirror, shower, lighting'], ['Key decision', 'Large-format stone in place of busy tiling'], ['Outcome', 'A clear focal point and calmer surfaces'], ['Team role', 'Completed by members of the ELLOR team']]} />
        </section>
        <section className={blocks.band}>
          <h2 className={blocks.h2} data-rise>{t('A bedroom wall, given a purpose.')}</h2>
          <div className={blocks.prose} data-fade><p>{t('A tired bedroom wall became a dressing table and a clear way through.')}</p></div>
          <Compare before="wall-before" after="wall-after" beforeAlt="A bedroom wall with striped wallpaper and a plain doorway." afterAlt="The same wall with a dressing table, a round lit mirror and a framed doorway." />
          <p className={blocks.note}>{t('Real photographs.')} {t(PRIOR_WORK)}</p>
        </section>
        <Sheets heading="How an enhancement runs" items={STEPS} />
      </Paper>
      <End heading="Discuss the potential of your property." cta="Discuss your property" topic="a renovation" />
    </>
  );
}
