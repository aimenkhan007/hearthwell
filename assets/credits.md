# Credits and licences

Every image, font and 3D model in this repo is listed here before it is committed.

## Fonts

| Asset | Source | Licence | Used in |
| --- | --- | --- | --- |
| Fraunces (variable, latin) | [@fontsource-variable/fraunces](https://fontsource.org/fonts/fraunces) from Google Fonts, by Undercase Type | SIL Open Font License 1.1 | WordPress theme headings; Shopify theme headings (`shopify/theme/assets/fraunces-latin-wght-normal.woff2`) |
| Inter (variable, latin) | [@fontsource-variable/inter](https://fontsource.org/fonts/inter) from Google Fonts, by Rasmus Andersson | SIL Open Font License 1.1 | WordPress theme body text; Shopify theme body text (`shopify/theme/assets/inter-latin-wght-normal.woff2`) |

## Logos and icons

| Asset | Source | Licence |
| --- | --- | --- |
| Hearthwell wordmark and house icon (WordPress, and `shopify/theme/snippets/logo.liquid`) | Drawn for this project as inline SVG | Own work |
| UI icons (phone, menu, close, arrow; Shopify `snippets/icon.liquid` adds cart, search, chevron, plus, minus, truck, return, swatch, filter, trash) | Drawn for this project as inline SVG | Own work |
| Favicon (`assets/icons/favicon.svg`, copied to `shopify/theme/assets/favicon.svg`) and Apple touch icon (`apple-touch-icon.png`, made by `npm run og`) | The logo mark on a forest square, drawn for this project | Own work |

## Images

| Asset | Source | Licence |
| --- | --- | --- |
| `assets/images/*.webp` (28 files: 12 project before/after pairs, home hero, 3 service images) | Flat room illustrations drawn by `tools/illustrations.mjs` for this project and converted to WebP with sharp | Own work |
| `plugins/hearthwell-core/assets/finish-picker/*.webp` (12 transparent layers: base, details, 4 cabinet colours, 3 counters, 3 floors) | Kitchen illustration split into layers by `tools/illustrations.mjs` for the finish picker | Own work |
| `plugins/hearthwell-core/assets/og/*.jpg` (26 link-preview cards, 1200x630) | Rendered by `tools/og.mjs` from the illustrations above, with the Fraunces and Inter fonts listed here and the own-work logo | Own work |

| `shopify/seed/images/*.jpg` (185 Shopify product images, 1200x1200: material close-ups and room views for 18 floors and tiles, drawings of 10 hardware pieces, 6 faucets and 6 vanities in every finish; 2 of them are also uploaded as home page images) | Drawn by `tools/shopify-images.mjs` for this project and saved as JPEG with sharp. Not committed: `npm run shopify:images` redraws them | Own work |
| `docs/portfolio/shopify/*` (8 PNG screenshots of the store at 1440 and 390 px; 6 JPEG screenshots of the product, cart, room kit and filter flows and of the admin order list with the two test orders) | Screenshots of this project's own Shopify theme and demo data, taken with Playwright and with the Claude Chrome extension | Own work |

Shopify theme: until products and images are added, empty spots show Shopify's built-in `placeholder_svg_tag` drawings, served by Shopify and not stored in this repo.

To replace an illustration with a photo, keep the file name, add a row here with the source URL, author, licence and the date you checked it, then run `wp hearthwell seed --reset`.

## Code libraries

Bundled into `dist/chunks/motion-*.js`, loaded only when the visitor has not asked for reduced motion.

| Library | Version | Licence |
| --- | --- | --- |
| [Lenis](https://github.com/darkroomengineering/lenis) smooth scroll | 1.3.30 | MIT |
| [GSAP](https://gsap.com) with ScrollTrigger | 3.15.1 | GSAP Standard License, free for all use including commercial |

Development tools (not shipped to visitors): Shopify CLI with Theme Check (MIT), Lighthouse (Apache 2.0), axe-core via @axe-core/playwright (MPL 2.0), Playwright (Apache 2.0), WordPress Playground CLI (GPL 2.0), esbuild (MIT), sharp (Apache 2.0).

## 3D models

| Asset | Source | Licence |
| --- | --- | --- |
| `shopify/seed/models/*.glb` (7 Shopify product models: faucet-basin 65 KB, faucet-bridge 93 KB, faucet-pulldown 93 KB, faucet-wall 35 KB, faucet-widespread 110 KB, shower-set 70 KB, vanity-24 44 KB; for the 6 faucets and the 24-inch vanity) | Built from simple shapes (lathe, tube and box) by `tools/shopify-models.mjs` for this project, written as glTF binary with no textures. Not committed: `npm run shopify:seed` rebuilds them before upload | Own work |

The 3D viewer itself is Shopify's model-viewer, loaded from Shopify's CDN through `Shopify.loadFeatures` and not stored in this repo.
