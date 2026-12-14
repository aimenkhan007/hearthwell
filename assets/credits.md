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
| UI icons (phone, menu, close, arrow; Shopify `snippets/icon.liquid` adds cart, search, chevron, plus, minus, truck, return, swatch, trash) | Drawn for this project as inline SVG | Own work |
| Favicon (`assets/icons/favicon.svg`, copied to `shopify/theme/assets/favicon.svg`) and Apple touch icon (`apple-touch-icon.png`, made by `npm run og`) | The logo mark on a forest square, drawn for this project | Own work |

## Images

| Asset | Source | Licence |
| --- | --- | --- |
| `assets/images/*.webp` (28 files: 12 project before/after pairs, home hero, 3 service images) | Flat room illustrations drawn by `tools/illustrations.mjs` for this project and converted to WebP with sharp | Own work |
| `plugins/hearthwell-core/assets/finish-picker/*.webp` (12 transparent layers: base, details, 4 cabinet colours, 3 counters, 3 floors) | Kitchen illustration split into layers by `tools/illustrations.mjs` for the finish picker | Own work |
| `plugins/hearthwell-core/assets/og/*.jpg` (26 link-preview cards, 1200x630) | Rendered by `tools/og.mjs` from the illustrations above, with the Fraunces and Inter fonts listed here and the own-work logo | Own work |

Shopify theme: until products and images are added (S2), empty spots show Shopify's built-in `placeholder_svg_tag` drawings, served by Shopify and not stored in this repo.

To replace an illustration with a photo, keep the file name, add a row here with the source URL, author, licence and the date you checked it, then run `wp hearthwell seed --reset`.

## Code libraries

Bundled into `dist/chunks/motion-*.js`, loaded only when the visitor has not asked for reduced motion.

| Library | Version | Licence |
| --- | --- | --- |
| [Lenis](https://github.com/darkroomengineering/lenis) smooth scroll | 1.3.30 | MIT |
| [GSAP](https://gsap.com) with ScrollTrigger | 3.15.1 | GSAP Standard License, free for all use including commercial |

Development tools (not shipped to visitors): Shopify CLI with Theme Check (MIT), Lighthouse (Apache 2.0), axe-core via @axe-core/playwright (MPL 2.0), Playwright (Apache 2.0), WordPress Playground CLI (GPL 2.0), esbuild (MIT), sharp (Apache 2.0).

## 3D models

None yet.
