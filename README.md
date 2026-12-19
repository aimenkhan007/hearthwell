# Hearthwell

**Hearthwell is a demo project with a fictional brand.** It is a portfolio project: a remodeling company website on WordPress (Hearthwell Remodeling) and a materials shop on Shopify (Hearthwell Supply). The business, people, projects, prices and reviews are invented.

> Independent demo inspired by remodeling and flooring sites I built for clients. I rebuilt the idea from scratch with a custom theme.

## Status

| Phase | What | State |
| --- | --- | --- |
| Setup | Repo, rules, credits, build and lint | Done |
| W1 | Custom WordPress theme foundation | Done |
| W2 | Content model, 11 blocks, demo content seed | Done |
| W3 | Finish picker, estimator, Lenis and GSAP | Done |
| W4 | Quote funnel and forms | Done |
| W5 | SEO, structured data, speed, static export | Done |
| S1 | Shopify theme foundation (Online Store 2.0) | Done |
| S2 | 40 demo products, collections, metafields, seed script | Done (seed runs against your dev store) |
| S3 | Swatches, flooring calculator, free samples (limit 5) | Done |
| S4 | 3D fixture viewer, room kit bundle builder | Done |
| S5 | Filters, cross-links, test checkout | Done |
| Publishing | Static site on Cloudflare Pages, Playground demo link, store linked to it, screenshots | Done |
| Final checks | Live tests, Lighthouse, mobile pass; case study on the portfolio | Done |
| Redesign (v2) | Bold photo-led look on both sites: shared tokens with 3 presets, 50 Pixabay photos, GSAP motion | Done, see [docs/REPORT.md](docs/REPORT.md) |

## Live demo

- **Hearthwell Remodeling (WordPress, static copy):** https://hearthwell-remodeling.pages.dev
- **Open the real WordPress demo (WordPress Playground):** https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/aimenkhan007/hearthwell/v2.0.0/playground/blueprint-web.json (runs WordPress in your browser with the custom theme and plugin and the seeded demo content, logged in as admin; nothing is saved when you close the tab)
- **Hearthwell Supply (Shopify dev store):** https://hearthwell-supply.myshopify.com (password-protected dev store; the password is on the portfolio page)
- **Case study:** https://aimen-khan.vercel.app/projects/hearthwell
- **Code:** this repository

## Run it locally

Needs Node 22 or newer. No PHP or LocalWP needed for a quick look.

```bash
npm install
npm run wp      # builds the theme, then starts WordPress Playground on http://127.0.0.1:9400
```

Playground runs real WordPress in Node with the theme and plugin mounted from this repo, so edits show on reload. The blueprint runs the seed, so the site starts with 4 service areas, 12 projects and 8 pages. Its database resets when the server stops.

In LocalWP, seed the same content with WP-CLI:

```bash
wp hearthwell seed            # uses ../../../../assets/images from the plugin folder
wp hearthwell seed --reset    # removes earlier seed content first
```

To use LocalWP instead, create a site and symlink the two folders into it:

```bash
ln -s "$PWD/wordpress/wp-content/themes/hearthwell" "<LocalWP site>/app/public/wp-content/themes/hearthwell"
ln -s "$PWD/wordpress/wp-content/plugins/hearthwell-core" "<LocalWP site>/app/public/wp-content/plugins/hearthwell-core"
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run build` | Builds theme CSS and JS with esbuild into `wordpress/wp-content/themes/hearthwell/dist/` |
| `npm run dev` | Rebuilds on change |
| `npm run lint` | JSON validity, JS syntax, PHP file guards, no external font or tracking calls, `php -l` when PHP is installed, palette contrast |
| `npm run playground:zips` | Builds, then packs the theme, plugin and images for the browser demo link |
| `npm run wp` | WordPress Playground with the theme, plugin and images mounted, seeded with demo content |
| `npm run photos:fetch` | Fetches the photo shot list from the Pixabay API (needs `PIXABAY_API_KEY` in `.env`, never committed); originals stay out of git |
| `npm run photos:process` | Crops the photos to WebP (at most 200 KB) in `assets/images/`, writes sizes and alt text to `manifest.json`, and the credits table |
| `npm run lint:php` / `npm run phpunit` | `php -l` and PHPUnit through Playground's PHP (no local PHP needed) |
| `npm run budget` | Gzipped JS per page on the static copy, against the 150 KB home page budget |
| `npm run shopify:check` | Theme Check on `shopify/theme` (fails on errors) |
| `npm run shopify:images` | Makes the 198 Shopify product, collection and home images from the photo set into `shopify/seed/images/` |
| `npm run shopify:seed -- --store <name>.myshopify.com` | Creates or updates the products, collections, metafields and menus on the dev store (`--dry-run` checks the data without a store) |
| `npm run test:shopify` | Playwright tests on the dev store (needs `SHOPIFY_STOREFRONT_PASSWORD`; `SHOPIFY_THEME_ID` previews an unpublished theme) |
| `npm run lighthouse:shopify` | Lighthouse on the store's home, collection, product and cart pages, mobile and desktop (reuses the session from `test:shopify`); results in [docs/lighthouse/shopify.md](docs/lighthouse/shopify.md) |
| `npm run shopify:dev` | Previews the Shopify theme on your dev store (asks you to log in and pick the store) |

## Design notes

- **One tokens file for both sites:** [`assets/tokens/tokens.css`](assets/tokens/tokens.css) holds every colour, font, size and radius as CSS variables. The build copies it into the WordPress theme and `shopify/theme/assets/`.
- **Three presets, one switch:** A (default) near-black `#0E0E0E`, signal yellow `#FFC400`, off-white `#FAF7F0`, hot orange `#FF5A1F`; B black, electric blue `#2D5BFF`, lime `#C6FF3D`; C navy `#0E2A59`, orange `#FF7A00`, cream. Change `preset` in `inc/brand.php` (WordPress) or Theme settings > Colours (Shopify); it sets `data-preset` on `<html>`.
- **Contrast:** yellow is never used for text on a light background; text on yellow is black. Accent colours used as text have darker text-only versions. `npm run lint:contrast` checks 87 text and background pairs across all three presets.
- **Fonts:** Bricolage Grotesque (headings, weight 800) and Inter (body), self-hosted, `font-display: swap`, preloaded. No external font requests.
- **Photos:** 50 Pixabay photos (Pixabay Content License), credited in [assets/credits.md](assets/credits.md) and on the site's Photo credits page, linked in the footer.
- **Motion:** GSAP, ScrollTrigger and Lenis load in a separate chunk only when motion is allowed. Page-load curtain, rising headline words, parallax, fade-ups, count-up stats, marquees, hover zoom with a colour wash, magnetic buttons, a pinned sideways gallery, a process line drawn on scroll, the before/after handle hint and a sticky mobile quote bar. With `prefers-reduced-motion` all of it is off.
- The mobile menu is a native `<dialog>`: focus trap, Escape and an inert page behind it come from the browser.

## Content model (hearthwell-core)

- **Post types:** `project` (archive at `/projects/`) and `service_area` (at `/service-areas/<city>/`).
- **Taxonomies:** `room_type` (Kitchen, Bathroom, Flooring) and `project_style`.
- **Meta:** scope, duration, budget range, before and after images, service area; city intro, neighbourhoods, map link. Edited in plain meta boxes, no ACF, and exposed to the REST API.
- **Blocks:** hero, trust bar, services cards, feature, before/after slider, process steps, projects grid, reviews, service areas, FAQ (with FAQPage JSON-LD) and call-to-action band. All are rendered in PHP, and one shared editor script builds their settings panels.
- **Structured data:** city pages output a HomeAndConstructionBusiness that says it is a fictional demo. There are no ratings in any schema.

## Shopify theme (S1)

`shopify/theme` is an Online Store 2.0 theme written from scratch (not Dawn): JSON templates for index, collection, product, cart, page, 404, search, list-collections and password, with header and footer section groups.

- **Header:** menu with keyboard-friendly dropdowns (`<details>`, Escape closes), a mobile menu that works without JavaScript, a search dialog, and a cart link with a live item count.
- **Cart drawer:** a native `<dialog>` redrawn through the Ajax Cart API and the Section Rendering API (`sections=cart-drawer`), with quantity steppers, remove, and a status message for screen readers. Without JavaScript the cart link and the product form fall back to the cart page.
- **Settings:** colour preset (A, B or C, from the shared tokens file), body size, cart drawer or cart page, shipping note, and the link to the remodeling site.
- **Home:** full-bleed photo hero with rising words, a materials marquee (with a pause button), count-up stats, room cards, free samples, best sellers, room kits. Product cards zoom with a colour wash; adding to the cart confirms on the button and bumps the cart count.
- **Notice:** one line in the footer, "Hearthwell is a demo project with a fictional brand.", with the test-checkout note and a Photo credits link.
- **Test checkout:** the cart page explains Shopify's test payment gateway, formerly the Bogus Gateway (card number `1`). No real payments.

Check it with `npm run shopify:check`. To preview it, run `npm run shopify:dev -- --store <your-dev-store>.myshopify.com` and sign in when the CLI asks.

## Shopify catalogue (S2)

`shopify/seed/catalog.mjs` holds 40 fictional products: 10 floors, 8 tiles, 10 cabinet hardware pieces, 6 faucets and 6 vanities, with invented names, text and prices. `npm run shopify:seed` sends them to the dev store through the Admin GraphQL API via `shopify store execute`, so no custom app, access token or paid plan is needed. It runs again safely: products are matched by handle.

- **Variants:** a Colour or Finish option on every product (185 variants). Every floor and tile also has a Purchase option, Box or Free sample, and the Free sample variant costs $0.
- **Metafields** (namespace `custom`): product `material`, `finish`, `coverage_per_box` (sq ft), `sample_available`, `model_3d`; variant `swatch` (colour), `colour_family`, `room_image` (the room view for that colour, for S3).
- **Collections:** by room (Kitchen, Bathroom, Powder room, Living spaces, by tag), by category (Flooring, Tile, Cabinet hardware, Faucets, Vanities, by product type), plus Free samples and Best sellers.
- **Menus:** the main and footer menus are rebuilt from these collections, and the home page sections point at them.
- **Images:** drawn by `tools/shopify-images.mjs` (own work); see the credits.

The home page "Build a kit" button links to the Room kits page (S4).

## Product page and free samples (S3)

- **Swatches:** the Colour or Finish option is a radio group of swatch pills (the colour comes from the variant `swatch` metafield, and the name is always shown, so colour is never the only cue). Picking one swaps the close-up and the room view (variant `room_image`), updates the price and the URL, and works with arrow keys.
- **Flooring calculator:** on floors and tile. Room size in square feet + 10% waste, divided by the box coverage (`coverage_per_box`) and rounded up, gives boxes and a price; "Use N boxes" fills the quantity. The result is announced to screen readers.
- **Free samples:** floors and tile have a $0 "Free sample" variant. The "Add free sample" form adds it with a visible `Sample of` property, plus hidden `_parent_product_id` and `_sample` properties, through the Ajax Cart API. The picker hides the Purchase option, so the main button always buys boxes.
- **Limit of 5:** a **browser-side demo rule**. theme.js reads `/cart.js` before adding a sample and refuses a sixth; it also refuses raising a sample line in the cart. The cart drawer and cart page show "N of 5 free samples" with a progress bar. A real store would enforce this on the server with a Cart and Checkout Validation Function, because anyone can post to `/cart/add` directly. The limit is a theme setting (Cart > Free samples per order).
- **Product cards:** a "Free sample" badge and the first five swatches with a count ("4 colours").

`npm run test:shopify` covers the swatches (including the keyboard), the calculator, the drawer (Escape returns focus), the sample limit, and axe checks on the product page, drawer and cart.

## 3D viewer and room kits (S4)

- **3D models:** the 6 faucets and the 24-inch vanity each have a small GLB (35–110 KB) built from simple shapes by `tools/shopify-models.mjs` (own work, not committed; the seed rebuilds them and refuses any over 3 MB). They upload as Shopify `MODEL_3D` media.
- **Viewer:** a "3D viewer" section under the product shows the poster image and a "View in 3D" button. Shopify's model-viewer loads only when the button is pressed (`Shopify.loadFeatures`). Drag or arrow keys rotate it. It slowly auto-rotates, except with `prefers-reduced-motion`. Picking a finish swatch recolours the model's `finish` material (or the vanity `body`), and changes its roughness for matte, polished and aged finishes. A text description sits beside it, and loading and ready states are announced.
- **Room kits** (`/pages/room-kits`, template `page.bundle`): choose the Powder room kit or the Kitchen refresh kit, then one product and finish for each of 4 steps (products and quantities are section blocks, editable in the theme editor). The summary and total update live. "Add kit to cart" sends **one** `/cart/add.js` request with all items, each with a visible `Room kit` property and a shared hidden `_bundle_id`. There is no kit discount: the prices are the normal ones.

`tests-shopify/s4.spec.mjs` checks that the model loads and recolours, that it does not auto-rotate with reduced motion, the kit total, the single add request and its properties, and axe on both pages.

## Filters, cross-links and test checkout (S5)

- **Filters:** collection pages use Shopify's own storefront filtering (`collection.filters`), so the store does the filtering and the theme draws it. The seed adds three short filter fields next to the existing colour family:
  - Material: product `material_type` (Wood, Vinyl, Porcelain, Brass, ...)
  - Colour: variant `colour_family`, shown with a colour dot and its name
  - Finish: variant `finish_type` (Matte, Satin, Gloss, Brushed, ...)
  - Price: product `price_band` (Under $25 ... $500 and up), shown in price order. Shopify's own price filter is hidden when this one is on, because it would match every floor and tile through its $0 free-sample variant.

  Which filters appear is chosen in Shopify's free **Search & Discovery** app (see the setup below).
- **URL state and keyboard:** the filter form is a plain GET form, so a filtered page has its own address (`?filter.p.m.custom.material_type=Wood&sort_by=price-ascending`) and works without JavaScript (Apply button). With JavaScript each change redraws the section through the Section Rendering API, the address follows with `history.pushState` (Back works), the product count is announced, and focus stays on the control you used. Groups are `<details>` elements; checkboxes, links and the sort menu are normal form controls. Active filters show as removable chips, plus "Clear all filters". On phones the filters fold into a "Filters" button.
- **Cross-links:**
  - The WordPress footer links to the store.
  - The Materials section of the Kitchen, Bathroom and Flooring pages links to the matching collection (`shop:/collections/...` links, resolved from `shop_url` in `inc/brand.php`; empty hides them).
  - The store header and footer link to the remodeling site, and product pages offer "Get a free installation estimate". All use Theme settings > Brand > Hearthwell Remodeling site, and are hidden while that is empty.

### Checks

- `tests-shopify/s5.spec.mjs`: a filter narrows the grid by keyboard (Space), the URL follows, focus stays put, Back and Forward restore the list, chips remove filters, a filtered address loads filtered, sorting keeps the filter, the form works with JavaScript off, the four filters are present, and axe finds no WCAG A or AA violations on home, collection, product and cart.
- Lighthouse on the same four pages: see [docs/lighthouse/shopify.md](docs/lighthouse/shopify.md). The only accessibility audit below full marks is Shopify's preview bar iframe, which is not part of the theme.

- **Test orders** (placed by hand on 2026-12-15 through the test payment gateway, because Shopify's checkout pages block automated browsers):
  - **#1001, free samples:** 2 samples, $0.00 with free sample shipping, no payment step, Paid. Both lines carry `Sample of` (and the hidden `_parent_product_id`).
  - **#1002, room kit:** Kitchen refresh kit, 4 lines ($612.00) plus $9.00 shipping = $621.00, test card `1`, Paid. All 4 lines carry `Room kit: Kitchen refresh kit` and one shared `_bundle_id`.

  Checkout rejects fictional 555 phone numbers, so leave the optional phone field empty.

### Store setup (once, in the Shopify admin, free)

1. **Filters:** install **Search & Discovery** (by Shopify, free). Under Filters, add the product metafields *Material type* and *Price band* and the variant metafields *Colour family* and *Finish type*, and keep Availability.
2. **Test payments:** Settings > Payments > activate the **Test payment gateway** (Shopify's new name for the Bogus Gateway; development stores can only take test payments). At checkout, card number `1` approves, `2` declines and `3` simulates a gateway failure, with any future expiry date and any 3-digit security code. No money moves, and the store only ever uses this gateway.
3. **Shipping for the demo:** Settings > Markets > add an active **United States** market in USD (a new dev store only has its home country). In that market's shipping, add **Standard shipping** (flat $9.00) and **Free sample shipping** ($0.00, order amount $0.00 to $0.99), so a sample-only order really is free.

## Shopify portfolio

Screenshots are in [docs/portfolio/shopify](docs/portfolio/shopify/). The store is a password-protected dev store, so the password is given on the portfolio page. The build guide's walkthrough video was left out by choice; the screenshots below cover the same flows.

| Screenshot | Shows |
| --- | --- |
| `home-1440.png`, `home-390.png` | Home page, desktop and phone |
| `collection-tile-filters-1440.png`, `-390.png` | Tile collection with material, price band and colour filters |
| `product-bellmore-tile-1440.png`, `-390.png` | Product page with colour swatches |
| `room-kits-1440.png`, `-390.png` | Room kit builder |
| `flow-1-room-calculator.jpg` | Box calculator: 120 sq ft plus 10% waste is 22 boxes |
| `flow-2-free-sample-button.jpg` | "Add free sample", up to 5 per order |
| `flow-3-cart-2-of-5-samples.jpg` | Cart drawer with the sample progress bar and a $0.00 subtotal |
| `flow-4-room-kit-builder.jpg` | Kitchen refresh kit with its live total |
| `flow-5-collection-filters.jpg` | Filter counts on the Tile collection |
| `admin-test-orders-paid.jpg` | Test orders #1001 ($0.00) and #1002 ($621.00), both paid with the test payment gateway |

The 1440 and 390 screenshots hide Shopify's own preview bar, which is not part of the theme. The `flow-*` shots were taken at about 1054 px wide, before the header fix below, so their menu labels wrap.

Theme check on 2026-12-17: 49 files inspected, no offenses (`npm run shopify:check`).

The full menu needs about 1200 px with tighter spacing, so below 1200 px the header uses the menu drawer. The header's "Remodeling services" link shows from 1440 px; below that it is in the footer and the drawer. Checked at 1199, 1200, 1280, 1366, 1439, 1440 and 1920 px: no wrapping or sideways scroll.

## Credits

See [assets/credits.md](assets/credits.md).

## Interactive tools (W3)

- **Finish picker** (`hearthwell/finish-picker`, on the kitchen page): radio swatches swap stacked transparent WebP layers for cabinets, counter and floor. The choice is saved in `localStorage` as `hearthwell:look` and carried into the quote form and the estimator.
- **Cost estimator** (`hearthwell/estimator`, on `/estimate/`): four steps (room, size, finish level, timeline). Price = fixed cost + size × rate for the level, times a timeline factor, shown as a ±12% range. All numbers live in `plugins/hearthwell-core/data/estimator.json` and are printed as a table on the page. Results are sample figures, labelled as not a real quote. Its short lead form sends through the same path as the quote form (below).
- **Motion**: Lenis smooth scroll and GSAP ScrollTrigger reveals load as a separate chunk after the page is idle, and never load when `prefers-reduced-motion` is set.

## Quote funnel and forms (W4)

Finish picker or estimator → quote form on `/contact/#quote` → thank-you page `/contact/thanks/`.

- **Quote form** (`hearthwell/quote-form`): five steps (project type, rooms, budget, timeline, contact details). Each "Next" checks the step; problems show next to the field and in an error summary that takes focus and links to each field. A saved estimate or kitchen look is filled in, and the visitor can leave either out. Options live in `plugins/hearthwell-core/data/quote.json`. Without JavaScript it is a plain form with every step showing, posting straight to the form service.
- **Thank-you page** (`hearthwell/quote-summary`): shows the visitor's last request from their own browser (`localStorage` key `hearthwell:last-request`), with a button to delete it. The page is `noindex`.
- **Spam**: a hidden honeypot field, named the way each service expects (`botcheck` for Web3Forms, `_gotcha` for Formspree). If it is filled, nothing is sent or stored.
- **Funnel**: each step is logged to the browser console as `[hearthwell] funnel: …`. There are no analytics accounts.

### Sending the forms

The forms post from the browser to a free form service, so they also work on the static export. Set the endpoint outside the code:

| Setting | Value |
| --- | --- |
| `HEARTHWELL_FORM_ENDPOINT` | `https://api.web3forms.com/submit`, or `https://formspree.io/f/<form id>` |
| `HEARTHWELL_FORM_KEY` | Web3Forms access key (Web3Forms only) |

For `npm run wp`, copy `.env.example` to `.env` (git-ignored) and fill it in, or set the variables in your shell. On a normal WordPress install, set them as environment variables or as constants in `wp-config.php`.

With no endpoint set, the forms run in **demo mode**: they validate and show the thank-you page, but nothing leaves the browser. The note under each form and the thank-you page say which mode is on.

## SEO, structured data and speed (W5)

- **Titles and descriptions**: every page has its own, written for search (the "Search and sharing" box on pages, projects and service areas; meta `hw_seo_title` and `hw_seo_description`). Every description says the company is fictional. `tests/seo.spec.mjs` checks length and uniqueness on every page in the sitemap.
- **Sharing**: Open Graph and Twitter tags, with a 1200x630 card per page made by `npm run og` (Chrome renders each card from the page's photo with the brand fonts).
- **Structured data**: one JSON-LD graph per page with the business (`HomeAndConstructionBusiness`, described as a fictional demo), the website, the page, breadcrumbs, a `Service` on each service page and per trade on city pages, and `FAQPage` from FAQ blocks. No ratings, reviews or prices.
- **Breadcrumbs**: shown on every page below the home page, from the same trail as the structured data.
- **Sitemap and robots**: WordPress core sitemap without user and taxonomy lists, plus the `/projects/` page; the thank-you page and taxonomy lists are `noindex`.
- **Speed**: WebP images with `srcset`, `sizes`, width and height; the hero image loads first (`fetchpriority="high"`), the rest lazily. Fonts are self-hosted and preloaded. The animation code (Lenis, GSAP) loads after the page is idle, and never with reduced motion. No jQuery, emoji script, feeds, oEmbed or REST links on the front end.

### Static export

`npm run export` starts a logged-out WordPress Playground, crawls the site from the home page and the sitemap, and writes a plain HTML copy to `static/` (pages, CSS, JS, fonts, images, sitemap, `robots.txt`, `404.html` and a Cloudflare `_headers` file). Set `SITE_URL` to the address the copy will live at. `npm run serve` serves it on http://localhost:8080.

The build guide suggests the Simply Static plugin. This script does the same job from npm, without an admin screen, so the export can be repeated exactly.

### Publishing to Cloudflare Pages

The static copy is hosted on Cloudflare Pages (free plan) as a direct upload, because `static/` is built on this machine from WordPress Playground and is not committed.

1. `SITE_URL=https://hearthwell-remodeling.pages.dev npm run export`
2. Zip the contents of `static/` and upload them to the `hearthwell-remodeling` Pages project (Workers & Pages → the project → Create deployment). No build command.
3. Check the live site: `BASE_URL=https://hearthwell-remodeling.pages.dev npm test` and `BASE_URL=https://hearthwell-remodeling.pages.dev npm run lighthouse` (writes [docs/lighthouse/live.md](docs/lighthouse/live.md)).

The Shopify theme setting **Hearthwell Remodeling site** (`remodeling_url`) points at the same address, so the store's header, footer and product pages link back to it.

### Browser demo (WordPress Playground)

[`playground/blueprint-web.json`](playground/blueprint-web.json) installs the theme, plugin and demo images from [`playground/zips/`](playground/zips/) and runs the seed, so the link above shows the real WordPress site with no server. The zips are fetched from `raw.githubusercontent.com`, which allows downloads from other sites. After changing the theme, plugin or images, run `npm run playground:zips` and commit the zips.

### Tests and Lighthouse

- `npm test`: Playwright on the static copy. Checks titles, descriptions, canonical URLs, Open Graph, structured data, breadcrumbs, the single footer notice (and no per-image labels), robots, sitemap, 404, unique city intros, image loading, reduced motion, and axe (WCAG 2.2 AA) on the key pages, including the estimator result and the quote form's error state.
- `npm run lighthouse`: mobile and desktop, results in [docs/lighthouse](docs/lighthouse/README.md).
