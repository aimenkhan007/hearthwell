# Hearthwell (demo)

**Demo company, fictional brand.** Hearthwell is a portfolio project: a remodeling company website on WordPress (Hearthwell Remodeling) and a materials shop on Shopify (Hearthwell Supply). The business, people, projects, prices and reviews are invented.

> Independent demo inspired by remodeling and flooring sites I built for clients. I rebuilt the idea from scratch with a custom theme.

## Status

| Phase | What | State |
| --- | --- | --- |
| Setup | Repo, rules, credits, build and lint | Done |
| W1 | Custom WordPress theme foundation | Done |
| W2 | Content model, 11 blocks, demo content seed | Done |
| W3 | Finish picker, estimator, Lenis and GSAP | Done |
| W4 | Quote funnel and forms | Next |
| W5 | SEO and speed | Not started |
| S1 to S5 | Shopify theme | Not started |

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
| `npm run wp` | WordPress Playground with the theme, plugin and images mounted, seeded with demo content |
| `npm run images` | Redraws the room illustrations into `assets/images/` |

## Design notes

- Palette and fonts live in `theme.json`. Fraunces and Inter are self-hosted (OFL); no external font requests.
- The brief's clay `#C4693D` reaches only 3.86:1 with white text, so buttons and accent text use a darker clay `#A4512B` (5.54:1 with white). The original clay is kept for decoration. `npm run lint:contrast` checks all 16 text and background pairs.
- The mobile menu is a native `<dialog>`: focus trap, Escape and an inert page behind it come from the browser.

## Content model (hearthwell-core)

- **Post types:** `project` (archive at `/projects/`) and `service_area` (at `/service-areas/<city>/`).
- **Taxonomies:** `room_type` (Kitchen, Bathroom, Flooring) and `project_style`.
- **Meta:** scope, duration, budget range, before and after images, service area; city intro, neighbourhoods, map link. Edited in plain meta boxes, no ACF, and exposed to the REST API.
- **Blocks:** hero, trust bar, services cards, feature, before/after slider, process steps, projects grid, reviews, service areas, FAQ (with FAQPage JSON-LD) and call-to-action band. All are rendered in PHP, and one shared editor script builds their settings panels.
- **Structured data:** city pages output a HomeAndConstructionBusiness that says it is a fictional demo. There are no ratings in any schema.

## Credits

See [assets/credits.md](assets/credits.md).

## Interactive tools (W3)

- **Finish picker** (`hearthwell/finish-picker`, on the kitchen page): radio swatches swap stacked transparent WebP layers for cabinets, counter and floor. The choice is saved in `localStorage` as `hearthwell:look` and carried into the estimator.
- **Cost estimator** (`hearthwell/estimator`, on `/estimate/`): four steps (room, size, finish level, timeline). Price = fixed cost + size × rate for the level, times a timeline factor, shown as a ±12% range. All numbers live in `plugins/hearthwell-core/data/estimator.json` and are printed as a table on the page. Results are sample figures, labelled as not a real quote. The lead form sends nothing.
- **Motion**: Lenis smooth scroll and GSAP ScrollTrigger reveals load as a separate chunk after the page is idle, and never load when `prefers-reduced-motion` is set.
