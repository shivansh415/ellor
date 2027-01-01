/** Everything the site says, in one place. Property cards and the article are samples for layout until ELLOR supplies the real ones. */
export const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3100';
/** Search engines are let in only once the site is on its own domain. */
export const LAUNCHED = process.env.ELLOR_LAUNCHED === '1';
export const img = (name: string) => `/img/v1/${name}.webp`;
export const BOOK = '/book-consultation';

export const STAGES = [
  ['Understand', 'Define the objective, capital allocation, time horizon, priorities and acceptable risk.', 'study'],
  ['Evaluate', 'Assess selected opportunities against market context, value, demand, liquidity, risk and future relevance.', 'shelf'],
  ['Acquire', 'Advise on the right course of action, negotiate and manage the transaction with discipline.', 'living2'],
  ['Own', 'Support leasing, ownership oversight, maintenance requirements and owner visibility.', 'bedroom'],
  ['Enhance', 'Identify improvements that can strengthen functionality, desirability or market position.', 'vanity'],
  ['Review', 'Reassess the asset as objectives and market conditions evolve: hold, improve, reposition or sell when appropriate.', 'columnbed'],
] as const;

/** name, what it asks of a property, where the photo looks (x%, y%), caption */
export const OBJECTIVES = [
  ['Residence', [['Lifestyle quality', 'How the home works on an ordinary day'], ['Location fit', 'Schools, commute and the places you use'], ['Specification', 'What is built in, and how well'], ['Long-term relevance', 'Whether it will still suit you later'], ['Resale strength', 'Who would want it after you']], 'living'],
  ['Income', [['Rental demand', 'Who will rent it, and how quickly'], ['Achievable rent', 'Against real comparables, not asking prices'], ['Ownership costs', 'Service charge, upkeep, voids'], ['Tenant profile', 'Who it suits, and for how long'], ['Liquidity', 'How easily it sells when plans change']], 'lounge'],
  ['Capital appreciation', [['Entry value', 'The price paid against recent sales'], ['Future supply', 'What else is coming nearby'], ['Market depth', 'How many buyers there really are'], ['Scarcity', 'What cannot easily be repeated'], ['Long-term demand', 'Why people will still want to be here']], 'chandelier'],
  ['Long-term hold', [['Asset quality', 'How well the building was made'], ['Community maturity', 'What is finished, and what is promised'], ['Resilience', 'How it copes with a slower market'], ['Upkeep', 'What will need replacing, and when'], ['Future competitiveness', 'How it compares with newer homes']], 'marblebath'],
  ['Repositioning', [['Current weaknesses', 'What holds the property back today'], ['Target audience', 'The buyer or tenant it should attract'], ['Improvement scope', 'What to change, and what to leave'], ['Cost discipline', 'Where spending stops adding value'], ['Repositioning potential', 'Where it could sit once improved']], 'wall-before'],
] as const;

export const SERVICES = [
  { slug: 'investment-advisory', topic: 'an acquisition', question: 'Where should capital be deployed, and why?', name: 'Investment and acquisition', text: 'Selective sourcing, property evaluation, comparative analysis, negotiation and transaction management for investors and buyers seeking a clear investment or ownership rationale.', pic: 'salon' },
  { slug: 'asset-management', topic: 'an existing portfolio', question: 'How do I keep control from abroad?', name: 'Asset management', text: 'Long-term oversight for investors and owners who want greater visibility and control across leasing, property condition, maintenance, reporting, improvement and portfolio review.', pic: 'bedroom' },
  { slug: 'sell-property-dubai', topic: 'selling a property', question: 'How should this asset be positioned to sell?', name: 'Sales and representation', text: 'Strategic property representation based on pricing context, buyer profile, positioning, relevant visibility and disciplined negotiation.', pic: 'dressing' },
  { slug: 'property-renovation-dubai', topic: 'a renovation', question: 'What should improve, and why?', name: 'Enhancement and renovation', text: 'Renovation and improvement strategies designed around the intended use of the property, target audience, functionality, desirability and future market position.', pic: 'marblebath' },
] as const;

/** title, text, and the point in the film where the step begins (0 to 1) */
export const FILM_STEPS = [
  ['The starting point', 'A tired room. We look first at what is holding the property back.', 0],
  ['What needs to change', 'Old surfaces come out. We decide what to change, and what to leave.', 0.125],
  ['The intervention', 'New stone, plaster and light go in, with cost kept in view.', 0.25],
  ['The repositioned space', 'A room with a clear purpose, ready for the people it is meant for.', 0.75],
] as const;
export const PRIOR_WORK = 'Previous works by members of the ELLOR team, completed before ELLOR was established.';
export const AI_NOTE = 'AI-visualised renovation, shown for illustration.';

export const PROPERTIES = [
  { slug: 'sample-residence', name: 'Sample residence', type: 'Apartment', objective: 'Income', why: 'Deep tenant demand and a layout that rents well.', weigh: 'Service charge above the area average.', pic: 'living2' },
  { slug: 'sample-villa', name: 'Sample villa', type: 'Villa', objective: 'Residence', why: 'A mature community with lasting resale strength.', weigh: 'Bathrooms will need updating within five years.', pic: 'salon' },
  { slug: 'sample-apartment', name: 'Sample apartment', type: 'Apartment', objective: 'Repositioning', why: 'A strong address held back by a dated interior.', weigh: 'Renovation scope must stay disciplined.', pic: 'bedwide' },
] as const;
export const LENS = [
  ['Demand', 'Who wants it, and how consistently'],
  ['Income potential', 'Against real comparables, not asking prices'],
  ['Liquidity', 'How easily it sells when plans change'],
  ['Future supply', 'What else is coming to the area'],
  ['Risk', 'What could weaken the strategy'],
] as const;

export const ARTICLE_SLUG = 'when-does-renovation-add-value';
export const ARTICLES = [
  ['When does renovation add value to a property?', 'Enhancement', 'story-design'],
  ['What makes a Dubai property liquid?', 'Investor guides', 'story-keys'],
  ['Dubai property investment: yield vs capital appreciation', 'Investor guides', 'story-lobby'],
  ['A guide to property management for overseas owners in Dubai', 'Ownership', 'story-shutters'],
  ['Buying property in Dubai: what international investors should evaluate', 'Investor guides', 'story-terrace'],
  ['Should you buy off-plan or ready property in Dubai?', 'Investor guides', 'story-models'],
  ['How to evaluate a Dubai property beyond the brochure', 'Market perspective', 'story-inspect'],
  ['Understanding service charges when buying property in Dubai', 'Ownership', 'story-courtyard'],
  ['Dubai property exit strategies: hold, improve or sell?', 'Market perspective', 'story-decision'],
  ['What international buyers should know before investing in Dubai real estate', 'Investor guides', 'story-arrival'],
] as const;

export const TOPICS = ['an acquisition', 'selling a property', 'an existing portfolio', 'leasing and ownership', 'a renovation', 'a partnership'] as const;

export const NAV = [
  ['About', '/about'],
  ['How we work', '/how-we-work'],
  ['Services', '/services'],
  ['Properties', '/properties'],
  ['Insights', '/insights'],
] as const;
