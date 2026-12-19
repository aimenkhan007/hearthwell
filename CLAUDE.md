# Hearthwell: rules for Claude Code

Read `docs/BUILD_GUIDE.md` before any work. It is the spec.

## Content
- Fictional brand and data only. Hearthwell Remodeling and Hearthwell Supply are a demo company.
- One disclosure only: the footer line "Hearthwell is a demo project with a fictional brand." on every page, and the same line in the README. No "demo", "stock" or "illustrative" labels on images or sections.
- No copied images or text from any real company, client or other site.
- No claims of licences, insurance, awards, ratings or years in business unless labelled as sample data. Reviews are labelled sample content. No ratings in structured data.
- Phone numbers use the fictional 555-01XX range. Addresses and cities are fictional.
- Every image, font and 3D model gets a licence entry in `assets/credits.md` before it is committed. Photos come from the Pixabay API (`PIXABAY_API_KEY` in `.env`, never committed).
- Colours, fonts and radii live only in `assets/tokens/tokens.css` (presets a, b, c).

## Money
- Free tools only. Never ask the user to pay, upgrade or enter a card.
- Shopify checkout uses the Bogus test gateway only.

## Quality
- Respect `prefers-reduced-motion`: Lenis, GSAP and every transition switch off. Home page JS stays under 150 KB gzipped (`npm run budget`).
- Everything works with a keyboard; focus is always visible.
- Text and button colour pairs reach 4.5:1 contrast (`npm run lint:contrast` checks the palette).
- One phase at a time. Run `npm run lint` and `npm run build` (and tests, once they exist) before finishing a phase.
- Report real numbers only: never invent test counts, scores or metrics.

## Commands (repo root)
- `npm run build` builds theme CSS and JS into `wordpress/wp-content/themes/hearthwell/dist/` and copies the self-hosted fonts.
- `npm run dev` rebuilds on change.
- `npm run lint` runs PHP-free checks: JS syntax via esbuild, JSON validity, palette contrast.
- `npm run wp` starts WordPress Playground on http://127.0.0.1:9400 with the theme and plugin mounted (no LocalWP or PHP needed).
- `npm run og` makes the Open Graph images in `hearthwell-core/assets/og/`.
- `npm run export` builds the static copy in `static/` (logged-out Playground, crawled); `SITE_URL` sets its address.
- `npm run serve` serves `static/` on http://localhost:8080 like Cloudflare Pages.
- `npm test` runs the Playwright tests (SEO, structured data, axe) against the static copy.
- `npm run lighthouse` runs Lighthouse on the static copy and writes `docs/lighthouse/`.
