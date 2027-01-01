# ELLOR website

Next.js 16, React 19, GSAP and Lenis. English at `/`, Arabic at `/ar`.

## Run it

You need Node 20.9 or newer.

```bash
git clone https://github.com/shivansh415/ellor.git
cd ellor
npm install
npm run dev
```

Then open http://localhost:3000. No environment variables are needed for local work.

## Where things are

| To change | Go to |
| --- | --- |
| English text, services, properties, articles | `lib/content.ts` (some headings sit in the page or component itself) |
| Arabic text | `lib/ar.ts` |
| Order of the home page sections | `app/(en)/page.tsx` |
| A section's design or animation | `components/<Name>.tsx` and `components/<Name>.module.css` |
| Colours, fonts, shared styles | `app/globals.css` |
| Other pages | `app/(en)/<page>/page.tsx` |
| Pictures | `public/img/v1` |

Home page sections, top to bottom: `Hero`, `Noise`, `Showcase`, `Book`, `Loop`, `Objective`, `Ask`, `Film`, `Shortlist`, `Insights`, `Abroad`, `Closing`. `Shortlist`, `Abroad` and `Closing` are in `components/HomeSections.tsx`.

## Good to know

- `lib/ar.ts` is keyed by the exact English sentence. If you change an English sentence, change its key there too, or the Arabic page loses that translation.
- Browsers keep files in `public/hero` for a year. Put a new set of hero pictures in a new folder (`v4`) and update `DIR` in `lib/hero-film.ts`.
- The consultation form is not connected to an inbox yet. See `app/api/consultation/route.ts`.
- Pushing here does not update the live site. It is published separately.

## Before you push

```bash
npm run typecheck
npm run build
```

Work on a branch and open a pull request:

```bash
git checkout -b fix/short-name
git push -u origin fix/short-name
```

## Environment variables (live site only)

| Name | Use |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | The site's own address, used in links for search engines |
| `ELLOR_LAUNCHED` | Set to `1` at launch to let search engines in |
