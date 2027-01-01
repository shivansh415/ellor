import Link from './Link';
import { BOOK, PROPERTIES, TOPICS } from '@/lib/content';
import { words } from '@/lib/words';
import Clock from './Clock';
import Pic from './Pic';
import styles from './Home.module.css';

export async function PropertyCard({ property }: { property: (typeof PROPERTIES)[number] }) {
  const { t } = await words();
  return (
    <Link className={styles.property} href={`/properties/${property.slug}`} prefetch={false}>
      <span className={styles.frame} data-img>
        <Pic name={property.pic} sizes="(max-width: 599px) 92vw, 45vw" />
        <span className={styles.tag}>{t(property.objective)}</span>
      </span>
      <span className={styles.propertyName}>{t(property.name)}</span>
      <span className={styles.reason}><b>{t('Why it deserves consideration')}</b>{t(property.why)}</span>
      <span className={styles.reason}><b>{t('What to weigh against it')}</b>{t(property.weigh)}</span>
    </Link>
  );
}

export async function Shortlist() {
  const { t } = await words();
  return (
    <section className={styles.shortlist} data-light>
      <header className={styles.split}>
        <h2 data-rise>{t('Selected opportunities. Better reasons.')}</h2>
        <div data-fade>
          <p>{t('We do not aim to show everything available in Dubai. We focus on selected opportunities that deserve consideration for a particular objective.')}</p>
          <Link className="btn btn-dark" href="/properties" prefetch={false}>{t('Explore the shortlist')}</Link>
        </div>
      </header>
      <div className={styles.properties}>
        {PROPERTIES.map((property) => <PropertyCard key={property.slug} property={property} />)}
      </div>
    </section>
  );
}

export async function Abroad() {
  const { t } = await words();
  return (
    <section className={styles.abroad}>
      <h2 data-rise>{t('Dubai base. Worldwide perspective.')}</h2>
      <Clock />
      <p>{t('For owners managing a Dubai property from abroad, ELLOR is the trusted local point of coordination, so you keep visibility and control without being here.')}</p>
    </section>
  );
}

export async function Closing({ heading = 'Start with the right conversation.', cta = 'Book a private consultation' }: { heading?: string; cta?: string }) {
  const { t } = await words();
  return (
    <section className={styles.closing}>
      <h2 data-rise>{t(heading)}</h2>
      <div className={styles.topics} data-fade>
        <p>{t('I would like to talk about')}</p>
        <ul>
          {TOPICS.slice(0, 5).map((topic) => (
            <li key={topic}><Link href={`${BOOK}?topic=${encodeURIComponent(topic)}`} prefetch={false}>{t(topic)}</Link></li>
          ))}
        </ul>
        <Link className="btn" href={BOOK} prefetch={false}>{t(cta)}</Link>
      </div>
    </section>
  );
}
