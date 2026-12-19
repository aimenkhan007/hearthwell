# Hearthwell Build Guide (WordPress + Shopify)

Source: the Hearthwell Build Guide doc (Dec 12, 2026). This file is the copy Claude Code works from.

## What Hearthwell contains

One fictional brand, two surfaces:

- **Hearthwell Remodeling** (WordPress): a lead-generation site for kitchen, bathroom and flooring remodeling in one US metro area. Custom theme, before/after sliders, finish picker, instant cost estimator, multi-step quote form, project gallery, service-area pages.
- **Hearthwell Supply** (Shopify): a store for flooring samples, tile, cabinet hardware and bath fixtures. Custom theme, free sample ordering, swatch-driven product pages, bundle builder, a 3D product viewer.

The two link to each other from their navigation.

## Ground rules

- No card and no purchase. Every tool has a free tier; checkout is a test payment gateway only.
- Fictional company, addresses and projects. Free or self-made photos, licence checked. Never copy a client site's photos, text or logo.
- Label every page: "Demo company, fictional brand". No claims of licences, insurance, awards or reviews that do not exist; sample reviews are labelled sample content.
- Attribution line: "Independent demo inspired by remodeling and flooring sites I built for clients. I rebuilt the idea from scratch with a custom theme."

## Design brief

The buyer is a homeowner between 40 and 65 spending real money on their house. They want to feel safe, see proof and get a number quickly. Motion should feel like quality craftsmanship: slow, smooth and purposeful, never flashy.

### Brand

- **Name:** Hearthwell. Shop: Hearthwell Supply.
- **Tone:** warm, calm, plain English, no jargon. Promise: "A clear price and a clear plan before we touch your home."
- **Palette:** deep forest green `#1F3D36`, warm cream `#F7F1E6`, clay `#C4693D` for buttons and accents, charcoal `#22262A` for text, soft sand `#E8DCC8` for panels. Every text and button pair must reach 4.5:1 contrast.
- **Type:** Bricolage Grotesque (heavy display) for headlines since the v2 redesign (Fraunces before), Inter for body; body text 18px or larger on desktop.
- **Photography:** bright, natural light, real-looking rooms. Free licensed or generated images, recorded in `assets/credits.md`.

### Motion and 3D rules

- Smooth scroll with Lenis and small GSAP reveals: fade and rise 24px over 0.6 seconds, never more.
- One signature interaction per page: before/after slider (home), finish picker (kitchens), 3D fixture viewer (shop).
- `prefers-reduced-motion` turns all of it off. Every interactive piece works with a keyboard.
- Phone number button fixed at the bottom on mobile. No autoplay sound, no popups on load.

### Pages: Hearthwell Remodeling (WordPress)

| Page | Sections in order |
| --- | --- |
| Home | Hero with headline, free-estimate button and phone; trust bar (years, projects, rating shown as sample data); services cards; before/after slider; finish picker teaser; 5-step process; project gallery; reviews (sample, labelled); service areas; final estimate call-to-action |
| Kitchen, Bathroom, Flooring | Intro with a price range; what is included; materials; mini gallery; FAQ with FAQ schema; estimate button |
| Estimator | 4 steps: room type, size slider, finish level (essential, designer, luxury), timeline; shows a price range and a lead form |
| Projects | Filterable grid by room type and style; each project has before, after, scope, duration, budget range |
| City pages | 4 service-area pages from one template: local intro, neighbourhoods, nearby projects, map link, LocalBusiness schema |
| About, Contact, Financing | Team (fictional), values, form, plain-language financing explainer with no real lender names |

### Pages: Hearthwell Supply (Shopify)

| Page | Sections in order |
| --- | --- |
| Home | Hero, shop by room, order free samples strip, best sellers, bundle teaser, trust row (delivery, returns, sample policy) |
| Collection | Filters (material, colour, finish, price), swatch grid, sort, sample badge |
| Product | Gallery, swatches that change the room image, flooring calculator (square feet to boxes), add sample (limit 5), 3D viewer for fixtures, specs, reviews placeholder, related items |
| Bundle builder | Choose a room kit (powder room, kitchen refresh), pick items, running total, one-click add all |
| Cart | Free sample progress (up to 5), shipping note, test checkout |

## Repo layout

```text
hearthwell/
  wordpress/
    wp-content/themes/hearthwell/        custom theme (PHP, blocks, assets)
    wp-content/plugins/hearthwell-core/  custom post types, estimator endpoint, schema
  shopify/
    theme/                               Online Store 2.0 theme (Liquid, JSON templates)
  assets/                                licensed images, 3D models, credits.md
  docs/                                  BUILD_GUIDE.md, case study, screenshots
  CLAUDE.md
```

## WordPress phases

### W1: theme foundation

Custom theme in `wordpress/wp-content/themes/hearthwell`, not a page builder or child theme. theme.json for palette, self-hosted Fraunces and Inter, spacing and 18px body text. Header (logo, menu, phone button, estimate button), footer, accessible mobile drawer, sticky mobile call bar, templates for home, page, single project, archive and 404. Skip link, visible focus styles, 4.5:1 contrast. Small build step for CSS and JS. No Elementor or page builder.

### W2: content model and blocks

In `hearthwell-core`: custom post types Project (room type, style, before and after images, scope, duration, budget range) and Service Area (city, neighbourhoods, intro). Taxonomies and ACF-free meta boxes or block bindings. Gutenberg blocks with a block.json each: hero, trust bar, services cards, before-after slider (draggable, arrow keys), process steps, reviews (labelled sample content), FAQ (outputs FAQPage schema), call-to-action band. WP-CLI or JSON seed: demo pages, 12 fictional projects, 4 service areas using images in `assets/`.

### W3: signature interactions

Finish picker on the kitchen page (cabinet colour, countertop, floor; layered images crossfade; summary with a "Save and request this look" button that fills the quote form). Estimator as a 4-step block in plain JavaScript: room type, size slider, finish level, timeline, then a price range from a transparent JSON table, with plain-words assumptions and the line "sample estimate for demo, not a real quote". Lenis and GSAP ScrollTrigger reveals within the design brief, all off under `prefers-reduced-motion`.

### W4: quote funnel and forms

Multi-step quote form (project type, rooms, budget, timeline, contact details) with validation, progress indicator and clear errors. Submits to a free endpoint (Web3Forms or Formspree free tier) set by an environment variable, with a honeypot and a note that this is a demo and no one will call. Last submission stored locally. Thank-you page. Funnel steps logged to the console (no analytics accounts).

### W5: SEO, schema and speed

Per-page titles and descriptions, Open Graph images, sitemap and robots, LocalBusiness and Service JSON-LD (marked demo, no fake ratings), FAQPage schema, breadcrumbs, unique city intros. WebP images with sizes and lazy loading, preloaded fonts, no unused CSS or JS, animation libraries deferred. Lighthouse on the exported static site; report real scores, mobile and desktop, per page type.

Done when: all pages exist, the estimator and finish picker work with a keyboard, and Lighthouse on the exported site has no accessibility errors.

## Shopify phases

- **S1:** Online Store 2.0 theme in `shopify/theme` (from scratch or rewritten Dawn), JSON templates and sections, header with search and cart drawer, footer, announcement bar, templates for index, collection, product, cart, page, 404, search; settings_schema for colours and fonts; `shopify theme check` clean.
- **S2:** seed 40 fictional products (flooring, tile, cabinet hardware, faucets, vanities), collections by room, colour and finish variants, metafields for material, finish, coverage per box, sample available, 3D model reference. Fictional prices, credits per image.
- **S3:** variant swatches that change main and room image; flooring calculator (square feet + 10% waste → boxes and price); Add free sample ($0 sample variant with a parent-product property); limit 5 in theme JS with cart-drawer progress bar; documented as a browser-side demo rule (a real store would use a Shopify Function). Ajax Cart API, no apps.
- **S4:** bundle builder (room kit, one option per category, live total, one add-to-cart request with a bundle property); model-viewer section with poster, lazy load, drag rotate, no auto-rotate under reduced motion, text alternative; CC0 or own models under 3 MB, recorded in credits.
- **S5:** filters by material, colour, finish, price with URL state and keyboard access; cross-links between the two sites; Bogus test gateway documented in the README; theme check, Lighthouse and axe on home, collection, product, cart.

Done when: theme check has no errors, a sample order and a bundle order complete with the test gateway, and the product page works with a keyboard.

## Publishing

- WordPress: static export with Simply Static to Cloudflare Pages (main demo); WordPress Playground blueprint as a second "Open the real WordPress demo" link; code on GitHub. Forms post to the W4 endpoint and search is hidden on the static copy, with a note.
- Shopify: password-protected dev store with the password on the portfolio page, a 30 to 45 second walkthrough video, screenshots, the theme on GitHub with theme check results, and optionally a public Storefront API page on Vercel.

## Final checks

- Playwright tests: estimator, finish picker, before/after keyboard, quote form validation, reduced motion; axe on home, kitchen, estimator, a city page. Shopify: theme check script; sample limit and test checkout test.
- Screenshots at 1440 and 390 widths in `docs/portfolio/`.
- README, case study, walkthrough script. Real test counts and Lighthouse scores only.
