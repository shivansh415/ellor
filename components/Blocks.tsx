import { words } from '@/lib/words';
import Link from './Link';
import type { CSSProperties, ReactNode } from 'react';
import { BOOK } from '@/lib/content';
import { crumbs } from '@/lib/seo';
import JsonLd from './JsonLd';
import Pic from './Pic';
import Skyline from './Skyline';
import styles from './Blocks.module.css';

type Hero = { title: string; intro: string; pics?: readonly string[]; shape?: number; cta?: string; href?: string; trail: [string, string][]; children?: ReactNode };

/** The top of every inner page: a large title and a short introduction, over a skyline of rooms when there are pictures. */
export async function PageHero({ title, intro, pics, shape, cta, href = BOOK, trail, children }: Hero) {
  const { t, to } = await words();
  const top = (
    <>
      <JsonLd data={crumbs([['Home', '/'], ...trail].map(([name, path]) => [t(name), to(path)]))} />
      <nav className={styles.trail} aria-label={t('Breadcrumb')}>
        <Link href="/" prefetch={false}>{t('Home')}</Link>
        {trail.map(([name, path], i) => i < trail.length - 1
          ? <Link key={path} href={path} prefetch={false}>{t(name)}</Link>
          : <span key={path} aria-current="page">{t(name)}</span>)}
      </nav>
      <h1 className={styles.title}>
        {t(title).split(' ').map((word, i) => <span key={i}><i style={{ animationDelay: `${0.1 + i * 0.06}s` }}>{word}</i> </span>)}
      </h1>
      <div className={styles.lead}>
        <p>{t(intro)}</p>
        {cta && <Link className="btn btn-dark" href={href} prefetch={false}>{t(cta)}</Link>}
        {children}
      </div>
    </>
  );
  return pics ? <Skyline pics={pics} shape={shape}>{top}</Skyline> : <header className={styles.plain}>{top}</header>;
}

/** Steps as sheets of paper: each one slides over the last and pins, like a file being laid out. */
export async function Sheets({ items, heading }: { items: readonly (readonly [string, string, string])[]; heading: string }) {
  const { t } = await words();
  return (
    <section className={styles.sheets}>
      <h2 className={styles.h2} data-rise>{t(heading)}</h2>
      <ol>
        {items.map(([title, text, pic], i) => (
          <li key={title} style={{ '--i': i } as CSSProperties}>
            <article data-sheet>
              <div className={styles.sheetText}>
                <span className={styles.step}>{t('Step')} {i + 1} {t('of')} {items.length}</span>
                <h3>{t(title)}</h3>
                <p>{t(text)}</p>
              </div>
              <div className={styles.sheetPic}><Pic name={pic} sizes="(max-width: 860px) 92vw, 42vw" /></div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** A long list read line by line: each line inks in as it arrives, and the picture beside it uncovers with the reading. */
export async function Points({ heading, items, dark, pic }: { heading: string; items: readonly string[]; dark?: boolean; pic?: string }) {
  const { t } = await words();
  return (
    <section className={styles.points} data-dark={dark ? '' : undefined}>
      <div className={styles.pointsSide}>
        <h2 className={styles.h2} data-rise>{t(heading)}</h2>
        {pic && <div className={styles.pointsPic} data-uncover><Pic name={pic} sizes="30vw" /></div>}
      </div>
      <ul data-ink>
        {items.map((item) => <li key={item}>{t(item)}</li>)}
      </ul>
    </section>
  );
}

/** A photograph that opens from a small window to the full screen. */
export async function Widen({ pic, alt }: { pic: string; alt: string }) {
  const { t } = await words();
  return (
    <section className={styles.widen} data-widen>
      <div><span><Pic name={pic} alt={t(alt)} sizes="100vw" /></span></div>
    </section>
  );
}

export async function Facts({ items }: { items: readonly (readonly [string, string])[] }) {
  const { t } = await words();
  return (
    <dl className={styles.facts} data-stagger>
      {items.map(([name, value]) => <div key={name}><dt>{t(name)}</dt><dd>{t(value)}</dd></div>)}
    </dl>
  );
}

/** The last word of a page. After a light page the dark arrives block by block, as it does on the home page. */
export async function End({ heading, cta = 'Book a private consultation', topic, afterDark }: { heading: string; cta?: string; topic?: string; afterDark?: boolean }) {
  const { t } = await words();
  return (
    <section className={styles.end}>
      {!afterDark && (
        <div className={styles.dusk} data-dusk aria-hidden="true">
          {Array.from({ length: 30 }, (_, i) => <i key={i} style={{ '--d': ((i * 17 + 5) % 30) / 30 * 0.7 + (1 - Math.floor(i / 10) / 2) * 0.27 } as CSSProperties} />)}
        </div>
      )}
      <div className={styles.endWords}>
        <h2 data-rise>{t(heading)}</h2>
        <Link className="btn" href={topic ? `${BOOK}?topic=${encodeURIComponent(topic)}` : BOOK} prefetch={false} data-fade>{t(cta)}</Link>
      </div>
    </section>
  );
}

/** Wraps an inner page: paper background, and the header turns dark over it. */
export function Paper({ children }: { children: ReactNode }) {
  return <div className={styles.paper} data-light>{children}</div>;
}
export { styles as blocks };
