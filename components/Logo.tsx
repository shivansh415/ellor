import { LETTERS, WORD } from '@/lib/wordmark';

export default function Logo({ className }: { className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      <svg viewBox="0 0 157.59 218.07" width="27" height="37" fill="currentColor">
        <path d="M78.8,202.86c-35.38,0-64.17-42.09-64.17-93.82S43.42,15.21,78.8,15.21s64.17,42.09,64.17,93.82-28.79,93.82-64.17,93.82M78.8,0C35.35,0,0,48.91,0,109.04s35.35,109.03,78.8,109.03,78.8-48.91,78.8-109.03S122.25,0,78.8,0"/><polygon points="116.05 90.57 116.05 62.73 41.65 62.73 41.65 76.5 53.29 76.5 53.29 102.1 41.55 102.1 41.55 115.69 53.29 115.69 53.29 141.57 41.65 141.57 41.65 155.34 116.05 155.34 116.05 127.61 102.35 127.61 102.35 141.57 69.5 141.57 69.5 115.87 95.5 115.87 95.5 102.1 95.42 102.1 69.5 102.1 69.5 76.5 102.35 76.5 102.35 90.57 116.05 90.57"/>
      </svg>
      <svg data-nav-word viewBox={`${WORD.x} ${WORD.y} ${WORD.width} ${WORD.height}`} width="92" height="19" fill="currentColor">
        {LETTERS.map((d) => <path key={d} d={d} />)}
      </svg>
    </span>
  );
}
