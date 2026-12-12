# Hearthwell (demo)

**Demo company, fictional brand.** Hearthwell is a portfolio project: a remodeling company website on WordPress (Hearthwell Remodeling) and a materials shop on Shopify (Hearthwell Supply). The business, people, projects, prices and reviews are invented.

> Independent demo inspired by remodeling and flooring sites I built for clients. I rebuilt the idea from scratch with a custom theme.

## Status

| Phase | What | State |
| --- | --- | --- |
| Setup | Repo, rules, credits, build and lint | Done |
| W1 | Custom WordPress theme foundation | Done |
| W2 | Content model and blocks | Next |
| W3 to W5 | Interactions, quote funnel, SEO and speed | Not started |
| S1 to S5 | Shopify theme | Not started |

## Run it locally

Needs Node 22 or newer. No PHP or LocalWP needed for a quick look.

```bash
npm install
npm run wp      # builds the theme, then starts WordPress Playground on http://127.0.0.1:9400
```

Playground runs real WordPress in Node with the theme and plugin mounted from this repo, so edits show on reload. Its database resets when the server stops.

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
| `npm run wp` | WordPress Playground with the theme and plugin mounted |

## Design notes

- Palette and fonts live in `theme.json`. Fraunces and Inter are self-hosted (OFL); no external font requests.
- The brief's clay `#C4693D` reaches only 3.86:1 with white text, so buttons and accent text use a darker clay `#A4512B` (5.54:1 with white). The original clay is kept for decoration. `npm run lint:contrast` checks all 16 text and background pairs.
- The mobile menu is a native `<dialog>`: focus trap, Escape and an inert page behind it come from the browser.

## Credits

See [assets/credits.md](assets/credits.md).
