import { words } from '@/lib/words';
import Link from './Link';
import { PROPERTIES } from '@/lib/content';
import Pic from './Pic';
import styles from './PropertySheets.module.css';

/** Each property fills the screen and the next slides over it. Its reason and its weakness sit on two ends of a beam. */
export default async function PropertySheets() {
  const { t } = await words();
  return (
    <section className={styles.section} aria-label={t('Selected properties')}>
      {PROPERTIES.map((property, i) => (
        <article key={property.slug} className={styles.sheet} data-tone={i % 3}>
          <Link className={styles.picture} href={`/properties/${property.slug}`} prefetch={false} aria-label={t(property.name)} data-img>
            <Pic name={property.pic} sizes="(max-width: 860px) 100vw, 45vw" />
          </Link>
          <div className={styles.words}>
            <p className={styles.kind}>{t(property.type)}{t(',')} {t('for')} {t(property.objective).toLowerCase()}</p>
            <h2 data-rise>{t(property.name)}</h2>
            <div className={styles.scale}>
              <div className={styles.beam} aria-hidden="true" />
              <div className={styles.side}><h3>{t('Why it deserves consideration')}</h3><p>{t(property.why)}</p></div>
              <div className={styles.side}><h3>{t('What to weigh against it')}</h3><p>{t(property.weigh)}</p></div>
            </div>
            <Link className="btn btn-dark" href={`/properties/${property.slug}`} prefetch={false}>{t('View this property')}</Link>
          </div>
        </article>
      ))}
    </section>
  );
}
