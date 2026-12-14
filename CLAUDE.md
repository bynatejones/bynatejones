# bynatejones.com

Portfolio site for Nate Jones (ICG 600 1st AC, Los Angeles). Astro 7, static output.

## Commands
- `npm run dev`: dev server at http://localhost:4321 (Astro 7 daemonizes it; stop with `npx astro dev stop`).
- `npm run build`: must pass with no warnings. It also builds the one-page resume PDF and fails if
  the PDF doesn't fit on one page or a featured credit title isn't found.

## Workflow
- Work on `dev1`, open PRs into `main`. Pushing to `main` deploys to GitHub Pages
  (`.github/workflows/deploy.yml`, which also rebuilds every January 1st so the resume file name
  picks up the new year). DNS and analytics are on Cloudflare (proxied).
- Check visual changes at 1600, 1000, 820, 744, 390 and 320px wide: no horizontal scroll, edges
  aligned to the shared column, nothing wrapping awkwardly.

## Data
- `src/data/resume.json` is the single source for credits (home list, featured cards, portfolio
  captions, PDF). Dates are `YYMM`.
- Credit types, in this order everywhere (filters, PDF): Feature Film, Episodic, Commercial,
  Music Video, Documentary, Live Event, EPK, Short Film (`typeOrder` in `src/data/credits.ts`).
- Titles use curly quotes and spaced en dashes (`Ray Vaughn – ‘Set It Off’`); roles use
  `1st Assistant Camera – A Cam` style. Search normalises these, so plain typing still matches.
- Credits outside the camera department have no camera listed on purpose.
- `featured.ts` and `portfolio.ts` look credits up by exact title: update them when a title changes.
- Gear list: `src/data/gear.ts`.

## Styling
- All tokens and shared classes live in `src/styles/global.css`. New pages and sections use them
  (`.wrapper` / `--column-width`, spacing, radius and colour tokens) instead of one-off values.
  No inline styles, no `!important`, no hard-coded colours.
- Breakpoints: only 36em and 50em (documented at the top of `global.css`).
- Pill shapes for interactive and label elements (buttons, chips, nav, social icons), consistent
  sizes across the site.
- Prefer elements that scale smoothly with the window over layouts that jump or re-wrap at
  certain widths.
- Images: keep film grain and texture. The portfolio lightbox serves the untouched originals;
  thumbnails use high quality settings.

## Writing
- Public text has no emojis and should read naturally, not like AI output.
