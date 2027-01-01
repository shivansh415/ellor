import Ask from '@/components/Ask';
import Film from '@/components/Film';
import Hero from '@/components/Hero';
import Book from '@/components/Book';
import { Abroad, Closing, Shortlist } from '@/components/HomeSections';
import Insights from '@/components/Insights';
import Loop from '@/components/Loop';
import Noise from '@/components/Noise';
import Objective from '@/components/Objective';
import Showcase from '@/components/Showcase';
import { ATLAS, still } from '@/lib/hero-film';

export default function HomePage() {
  return (
    <>
      <link rel="preload" as="image" href={ATLAS} />
      <link rel="preload" as="image" href={still('start', 'w')} media="(orientation: landscape)" />
      <link rel="preload" as="image" href={still('start', 'm')} media="(orientation: portrait)" />
      <Hero />
      <Noise />
      <Showcase />
      <Book />
      <Loop />
      <Objective />
      <Ask />
      <Film />
      <Shortlist />
      <Insights />
      <Abroad />
      <Closing />
    </>
  );
}
