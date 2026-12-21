# Hearthwell v2 redesign: report

Hearthwell is a demo project with a fictional brand.

Everything below was measured on 2026-12-19 on the developer's Mac. Numbers that were not measured are not given.

## What changed

- **One design system for both sites.** [`assets/tokens/tokens.css`](../assets/tokens/tokens.css) holds every colour, font, size and radius. The build copies it into the WordPress theme and the Shopify theme.
- **Three presets, switched by one value.** `data-preset` on `<html>`, set from `inc/brand.php` (WordPress) or Theme settings > Colours (Shopify).
  - A (default): `#0E0E0E`, `#FFC400`, `#FAF7F0`, `#FF5A1F`
  - B: black, `#2D5BFF`, `#C6FF3D`
  - C: `#0E2A59`, `#FF7A00`, cream
- **Type.** Bricolage Grotesque, weight 800, for headings. Inter for body text. Both are self-hosted with `font-display: swap`.
- **Photos.** 50 real photos from the Pixabay API, used under the Pixabay Content License.
  - **Shot list:** kitchens, bathrooms, flooring, tile, cabinets, countertops, crews at work, living spaces, material close-ups, and 3 matched before/after pairs.
  - **Credits:** in [assets/credits.md](../assets/credits.md) and on the site's Photo credits page, which is linked in the footer.
  - **Disclosure:** one notice only, in the footer and in the README.
- **WordPress home, top to bottom:**
  1. Header with phone and "Get a free quote" buttons
  2. Full-bleed photo hero with two calls to action
  3. Photo marquee
  4. Count-up stats
  5. Photo service cards
  6. Homeowners / Builders and businesses split
  7. Before/after slider
  8. Sideways project gallery
  9. "Why Hearthwell"
  10. Five-step process
  11. Pricing-promise slider
  12. Words marquee
  13. Closing call to action
  14. City links
  15. Quote form
  16. Footer

  Service, city, project, estimator, contact and finish-picker pages use the same system.
- **Shopify home:**
  1. Full-bleed hero with rising words
  2. Materials marquee
  3. Count-up stats
  4. Room cards
  5. Samples band
  6. Best sellers
  7. Room kits
  8. Trust row

  The header, footer, buttons and cards match the WordPress site. Product cards zoom with a colour wash on hover, and adding to the cart confirms on the button and bumps the cart count.
- **Motion.** GSAP, ScrollTrigger and Lenis load as a separate chunk, only when motion is allowed:
  - page-load curtain
  - rising headline words
  - parallax
  - fade-ups
  - count-up numbers
  - marquees with a pause button
  - hover zoom with a colour wash
  - magnetic buttons
  - pinned sideways gallery (1024 px and wider)
  - process line drawn on scroll
  - before/after handle hint
  - sticky mobile quote bar
  - smooth anchor scrolling

  With `prefers-reduced-motion` none of it runs, and the animation libraries are not downloaded (tested).

All features from v1 still work: finish picker, estimator, quote funnel, before/after slider, city pages, free samples (limit 5), swatches, flooring calculator, room kit builder and 3D viewer.

## Measured results

### Checks

| Check | Result |
| --- | --- |
| `npm run lint` (JSON, JS syntax, PHP guards, no external fonts or trackers) | Pass, 927 files |
| `npm run lint:contrast` | 87 of 87 text and background pairs pass, across all 3 presets |
| `npm run lint:php` | 61 files, 0 errors |
| `npm run phpunit` | 15 tests, 612 assertions, OK |
| `npm test` (Playwright on the static export: SEO, structured data, single footer notice, robots, sitemap, 404, image loading, reduced motion, axe) | 15 of 15 passed |
| `npm run shopify:check` (Theme Check) | 50 files, no offenses |
| Shopify Playwright suite (`npm run test:shopify`, preview theme) | 8 passed, 10 failed. All 10 failures were Shopify's "Your connection needs to be verified" bot check page, not a theme error (see below) |

### axe (WCAG 2.2 A and AA)

| Page | Violations | Run by |
| --- | --- | --- |
| WordPress home `/` | 0 | `npm test` |
| WordPress service page `/kitchen-remodeling/` | 0 | `npm test` |
| WordPress quote page `/contact/`, and the quote form's error state | 0 | `npm test` |
| WordPress city page `/service-areas/merrow-park/` | 0 | `npm test` |
| WordPress estimate, projects, project, financing and thank-you pages | 0 | `npm test` |
| Shopify home | 0 | Separate axe run on the preview theme (the suite's home test hit the bot check) |
| Shopify product `/products/bellmore-fish-scale-tile` | 0 | Shopify suite |
| Shopify collection `/collections/tile` and cart | 0 | Separate axe run |
| Shopify room kits | 0 | Shopify suite |

### JavaScript (gzipped, static export)

| Page | First load | Including the motion chunk |
| --- | --- | --- |
| Home | 7.7 KB | 59.4 KB |
| Quote | 6.8 KB | 58.4 KB |
| Kitchen | 2.7 KB | 54.4 KB |

The home page budget is under 150 KB (`npm run budget`).

### Lighthouse 13.8.0, WordPress static export

Run 3 times per page and device. The table shows the median performance run. The full table for 8 pages is in [lighthouse/README.md](lighthouse/README.md).

| Page | Device | Perf (3 runs) | A11y | Best practices | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Home | mobile | 94 (94/94/98) | 100 | 100 | 100 | 2.1 s | 0 | 250 ms |
| Home | desktop | 100 (100/100/100) | 100 | 100 | 100 | 0.7 s | 0 | 0 ms |
| Quote `/contact/` | mobile | 99 (99/99/100) | 100 | 100 | 100 | 1.6 s | 0 | 70 ms |
| Quote `/contact/` | desktop | 100 (100/100/100) | 100 | 100 | 100 | 0.4 s | 0 | 0 ms |

On the other 6 pages, mobile performance was 99–100 and desktop 100. Every page scored 100 for accessibility, best practices and SEO. One desktop run on the project page scored 69, an outlier; its median was 100.

An earlier run served the copy on port 8081 while its links point to 8080. Fonts then loaded across origins and logged console errors, which dropped best practices to 96. That came from how the test was set up, not from the site. The numbers above come from the corrected run.

### Live remodeling site (after the upload on 2026-12-21)

https://hearthwell-remodeling.pages.dev serves the v2 build (stylesheet `main.css?ver=1797690482`, the same as the export).

- `npm test` against the live address: 15 of 15 passed.
- Lighthouse 13.8.0, 3 runs per page and device, all 8 pages: performance 100 on mobile and desktop (every run 100), accessibility, best practices and SEO 100. Mobile LCP 0.9–1.6 s, desktop 0.3–0.4 s, TBT 0 ms, CLS 0 except the projects list (0.006 mobile, 0.01 desktop). Full table: [lighthouse/live.md](lighthouse/live.md).

### Mobile pass (2026-12-21)

**Scan:** run in Chrome with touch on.
- **Remodeling site:** all 27 sitemap pages, on the live site, at 360, 390 and 768 px.
- **Store:** home, Tile and Flooring collections, a tile and a faucet product, room kits, cart and search, at the same widths.

**Results:**
- **Sideways scrolling:** 0 px on every page at every width.
- **Small tap targets:** three links were under 24 px tall:
  - the remodeling footer's "Visit the shop" link (20 px)
  - the author links in the photo credits table (19 px)
  - the store footer's "Photo credits" link (23 px)

  On touch screens they now have taller tap areas (47–50 px, measured), with no change to the layout. Confirmed on the live sites after the redeploy: the shop link measures 50 px and the credit links 48 px (remodeling site, stylesheet `main.css?ver=1797856320`), and the store's credits link measures 47 px. `npm test` on the live address passed 15 of 15 after the redeploy.

**Phone interactions (iPhone 13 emulation on the live remodeling site), all passing:**
- The menu drawer opens with focus inside. Escape returns focus to Menu, and the close button works.
- The sticky quote bar shows after scrolling, with Call and "Get a free quote" buttons 52 px tall.
- The promise slider's Next button moves 1 of 4 to 2 of 4, and the track scrolls sideways.
- Tapping the before/after photo moves the handle (50% to 19%).
- The quote form marks 4 fields on an empty submit, without sideways scrolling.
- There were no page errors.

**Store at 390 px, all passing:** the phone menu opens and Escape closes it; the marquee pause button works; the count-up ends on the real number. Shopify showed no bot check in this run.

### Lighthouse 13.8.0, Shopify store (preview theme)

Run 3 times per page and device; the median run is shown. Details are in [lighthouse/shopify.md](lighthouse/shopify.md).

| Page | Device | Perf | A11y | Best practices | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Home | mobile | 99 | 97 | 100 | 100 | 1.0 s | 0 | 120 ms |
| Home | desktop | 100 | 97 | 100 | 100 | 0.3 s | 0 | 0 ms |
| Collection (flooring) | mobile | 99 | 96 | 100 | 100 | 1.2 s | 0 | 100 ms |
| Collection (flooring) | desktop | 100 | 97 | 100 | 100 | 0.3 s | 0 | 10 ms |
| Product | mobile | 100 | 97 | 100 | 100 | 1.1 s | 0 | 80 ms |
| Product | desktop | 100 | 97 | 100 | 100 | 0.3 s | 0 | 0 ms |
| Cart | mobile | 100 | 96 | 100 | 100 | 1.0 s | 0 | 80 ms |
| Cart | desktop | 100 | 96 | 100 | 100 | 0.3 s | 0 | 0 ms |

The only failed accessibility audit on every store page was `frame-title`. It is caused by Shopify's theme preview bar, an iframe that Shopify adds to unpublished themes. It is not part of the theme.

### Images

- 50 site photos in `assets/images/`, WebP. The largest is 199,444 bytes, under 200 KB. 49 have alt text. The 50th, `texture-concrete`, is a decorative background and has empty alt on purpose.
- 10 finish-picker textures and 198 Shopify product, collection and home images, all made from the same photos.
- Images have width and height, `srcset` and `sizes`. The hero loads eagerly with high priority and the rest load lazily (checked by `npm test`).

### Layout

Screenshots at 375, 768 and 1440 px are in [screenshots/](screenshots/), for:
- WordPress home, kitchen, quote and city pages
- Shopify home, Tile collection and Bellmore tile product page

None of these pages scrolls sideways at any of the three widths (`scrollWidth` minus viewport width was 0 every time).

### Playground demo

The public link (`playground.wordpress.net` with `playground/blueprint-web.json`, pinned to the `v2.0.1` tag) loaded the redesigned home page, logged in as admin, in 24 seconds with nothing else running. An earlier check of the `main` link took 99 seconds while a Lighthouse run was using the same machine. The images zip is 5.0 MB (0.4 MB before the redesign), because real photos replaced drawn illustrations.

## What is simulated

- **The company:** the business, people, projects, prices, cities, phone numbers (555-01XX) and addresses are fictional.
- **Forms:** with no endpoint set, the quote, estimate and contact forms run in demo mode. They validate and show the thank-you page, but send nothing.
- **Estimator figures:** sample numbers from `data/estimator.json`.
- **Checkout:** Shopify's test payment gateway (card `1`). No real payments, orders or deliveries.
- **Free sample limit:** checked in the browser, not on Shopify's servers.
- **3D models:** simple models built for this project.
- **Photos:** licensed Pixabay photos. The site does not present them as the company's own work.

## Not done or not verified

- **Shopify suite:** 10 of 18 tests could not run because Shopify showed its bot check. These were:
  - samples limit
  - product page axe (it passed in a separate run)
  - cards
  - 3D viewer
  - room kit add
  - three filter tests
  - home axe
  - cart axe

  The home, collection and cart axe checks then passed in a separate run. The 3D viewer, room kits, sample limit and filters were last checked by hand on 2026-12-18, before the redesign. Their JavaScript was not changed, but the redesign itself has not been checked through those flows.
- **Shopify theme:** published as the store's live theme on 2026-12-21, after these measurements. The store scores above were taken on the preview, so they include the preview bar; the published theme has not been re-measured.
- **Presets B and C:** checked for contrast by `npm run lint:contrast` only. No screenshots or axe runs were made with them switched on.
- **Background video:** the hero uses a photo; there is no looping video.
- **Devices:** no real phone or tablet was tested. All mobile checks used Chrome with phone emulation (viewport, touch, mobile mode).
