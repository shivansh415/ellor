import { img } from '@/lib/content';

/** A site photograph, with a smaller file for phones. "name@30" looks 30% from the left. */
export default function Pic({ name, alt = '', sizes = '50vw', eager, className }: { name: string; alt?: string; sizes?: string; eager?: boolean; className?: string }) {
  const [file, at] = name.split('@');
  const wide = file.startsWith('story-') && file !== 'story-couple' && file !== 'story-report';
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className} src={img(file)} srcSet={`${img(`s/${file}`)} ${wide ? 800 : 560}w, ${img(file)} ${wide ? 1400 : 900}w`} sizes={sizes} alt={alt}
      loading={eager ? 'eager' : 'lazy'} decoding="async" style={at ? { objectPosition: `${at}% 50%` } : undefined}
    />
  );
}
