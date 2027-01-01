import { blocks, End, PageHero, Paper, Points, Widen } from '@/components/Blocks';
import Pic from '@/components/Pic';
import Standard from '@/components/Standard';
import { seo } from '@/lib/seo';
import { words } from '@/lib/words';

export const generateMetadata = () => seo('About ELLOR', 'ELLOR is a Dubai real estate advisory, brokerage and asset services company for investors, owners and buyers who want a clearer way to evaluate property.', '/about');

const VALUES = [
  ['Clarity', 'Every recommendation should have a clear reason.', 'pendants'],
  ['Composure', 'Important property decisions should not be driven by unnecessary pressure.', 'boucle'],
  ['Discipline', 'Advice is supported by market context, evidence and comparison.', 'tray'],
  ['Discretion', 'Client portfolios, objectives and transactions are treated as confidential.', 'fluted'],
  ['Long-term value', 'We consider the asset beyond the transaction.', 'column'],
  ['Selectivity', 'The right opportunity matters more than more opportunities.', 'sconce'],
] as const;
const TEAM = [['Ahmad Zainelabiden', 'Founder'], ['Firas', 'Managing Director'], ['Batoul Aboud', 'Executive Office Manager']] as const;
const TEXTURES = ['plaster', 'wave', 'marble'];

export default async function About() {
  const { ar, t } = await words();
  return (
    <>
      <Paper>
        <PageHero title="A clearer perspective on property." intro="Dubai offers extraordinary property choice. But more choice does not always make better decisions easier." pics={['plaster', 'column', 'fluted', 'sofawall', 'columnbed', 'salon', 'study']} shape={0} trail={[['About', '/about']]} />
        <section className={blocks.band}>
          <h2 className={blocks.say} data-read>{t('Does this asset make sense for the client? Every recommendation begins with that one question.')}</h2>
          <div className={blocks.prose} data-fade>
            <p>{t('It means considering opportunity and risk together, understanding the asset within its market context and assessing how it fits the client’s wider investment, lifestyle or ownership objectives.')}</p>
            <p>{t('ELLOR was created for investors, owners and buyers who want a clearer way to evaluate property, with less noise, stronger reasoning and a long-term view of the asset.')}</p>
          </div>
        </section>
        <Widen pic="story-terrace@42" alt="A man on a stone balcony looks over Dubai at dusk." />
      </Paper>
      <Standard heading="Our standard" items={VALUES} />
      <Paper>
        <Points heading="Who we work with" pic="story-couple" items={['Investors deploying or diversifying capital in Dubai property', 'Property owners, particularly those managing assets from abroad', 'Buyers acquiring a residence that should also remain a sound asset', 'Developers and professional partners with a clear strategic fit']} />
        <section className={blocks.band}>
          <h2 className={blocks.h2} data-rise>{t('Our team')}</h2>
          <div className={blocks.team}>
            {TEAM.map(([name, role], i) => (
              <div key={name} className={blocks.person}>
                <div className={blocks.portrait} data-img><Pic name={TEXTURES[i]} sizes="33vw" /><b aria-hidden="true">{t(name).split(' ').map((word) => word[0]).join(ar ? '\u200c' : '')}</b><span>{t('Portrait to follow')}</span></div>
                <h3>{t(name)}</h3><p>{t(role)}</p>
              </div>
            ))}
          </div>
        </section>
      </Paper>
      <End heading="Premium real estate deserves judgment, context and continuity." cta="Start a private conversation" />
    </>
  );
}
