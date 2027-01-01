'use client';

import { useEffect, useEffectEvent, useRef } from 'react';
import { loadImage } from '@/lib/gsap';
import { ATLAS } from '@/lib/hero-film';
import { playPreloader } from '@/lib/preloader-scene';
import { useLang } from './Lang';
import styles from './Preloader.module.css';

type Props = {
  /** first picture of the hero, once the film has started loading */
  film: { first: Promise<HTMLImageElement | null>; ready: Promise<unknown> } | null;
  onDone: () => void;
};

/** Photos fly in, lock into a tilted grid, fall into one column, and the middle one opens into the hero. */
export default function Preloader({ film, onDone }: Props) {
  const { t } = useLang();
  const box = useRef<HTMLDivElement>(null);
  const done = useEffectEvent(onDone);

  useEffect(() => {
    if (!film) return;
    const abort = new AbortController();
    // a fresh canvas per run: a released WebGL context cannot be reused
    const canvas = document.createElement('canvas');
    box.current?.append(canvas);
    (async () => {
      const [hero, atlas] = await Promise.all([film.first, loadImage(ATLAS)]);
      if (abort.signal.aborted) return;
      if (hero && atlas) await playPreloader({ canvas, atlas, hero, ready: film.ready, signal: abort.signal });
      else await film.ready;
      if (!abort.signal.aborted) done();
    })();
    return () => {
      abort.abort();
      canvas.remove();
    };
  }, [film]);

  return <div ref={box} className={styles.loader} role="status" aria-label={t('Loading ELLOR')} data-loader />;
}
