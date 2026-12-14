# Lighthouse results

Measured on 2026-12-14 with Lighthouse 13.8.0 on the static export (`npm run export`, served by `npm run serve` with gzip), on the developer's Mac. Each page and device ran 3 times; the table shows the run with the median performance score. Mobile uses Lighthouse's default simulated slow 4G and mid-range phone; desktop uses its desktop preset.

These are real measurements from one machine. Scores on the live host will differ a little.

## Mobile

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Home (`/`) | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms |
| Service page (`/kitchen-remodeling/`) | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms |
| Cost estimator (`/estimate/`) | 100 | 100 | 100 | 100 | 0.8 s | 0 | 0 ms |
| Contact and quote form (`/contact/`) | 100 | 100 | 100 | 100 | 1.6 s | 0 | 0 ms |
| Projects list (`/projects/`) | 100 | 100 | 100 | 100 | 0.8 s | 0 | 0 ms |
| Project (`/projects/wren-hollow-spa-bathroom/`) | 100 | 100 | 100 | 100 | 0.8 s | 0 | 0 ms |
| City page (`/service-areas/merrow-park/`) | 100 | 100 | 100 | 100 | 0.8 s | 0 | 0 ms |
| Content page (`/financing/`) | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms |

## Desktop

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Home (`/`) | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms |
| Service page (`/kitchen-remodeling/`) | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms |
| Cost estimator (`/estimate/`) | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms |
| Contact and quote form (`/contact/`) | 100 | 100 | 100 | 100 | 0.4 s | 0 | 0 ms |
| Projects list (`/projects/`) | 100 | 100 | 100 | 100 | 0.4 s | 0.009 | 0 ms |
| Project (`/projects/wren-hollow-spa-bathroom/`) | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms |
| City page (`/service-areas/merrow-park/`) | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms |
| Content page (`/financing/`) | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms |

## Audits below full marks

None in accessibility, best practices or SEO.

Rerun with `npm run export && npm run lighthouse`. Full reports go to `lighthouse-reports/` (not committed).
