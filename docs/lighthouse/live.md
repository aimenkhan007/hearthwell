# Lighthouse results: published site

Measured on 2026-12-16 with Lighthouse 13.8.0 on the published site, https://hearthwell-remodeling.pages.dev, from the developer's Mac. Each page and device ran 3 times; the table shows the run with the median performance score. Mobile uses Lighthouse's default simulated slow 4G and mid-range phone; desktop uses its desktop preset.

These are real measurements from one machine over a home connection.

## Mobile

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Home (`/`) | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms |
| Service page (`/kitchen-remodeling/`) | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms |
| Cost estimator (`/estimate/`) | 100 | 100 | 100 | 100 | 1.0 s | 0 | 0 ms |
| Contact and quote form (`/contact/`) | 100 | 100 | 100 | 100 | 1.3 s | 0 | 0 ms |
| Projects list (`/projects/`) | 100 | 100 | 100 | 100 | 0.9 s | 0.003 | 0 ms |
| Project (`/projects/wren-hollow-spa-bathroom/`) | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms |
| City page (`/service-areas/merrow-park/`) | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms |
| Content page (`/financing/`) | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms |

## Desktop

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Home (`/`) | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms |
| Service page (`/kitchen-remodeling/`) | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms |
| Cost estimator (`/estimate/`) | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms |
| Contact and quote form (`/contact/`) | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms |
| Projects list (`/projects/`) | 100 | 100 | 100 | 100 | 0.3 s | 0.009 | 0 ms |
| Project (`/projects/wren-hollow-spa-bathroom/`) | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms |
| City page (`/service-areas/merrow-park/`) | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms |
| Content page (`/financing/`) | 100 | 100 | 100 | 100 | 0.4 s | 0 | 0 ms |

## Audits below full marks

None in accessibility, best practices or SEO.

Rerun with `BASE_URL=https://hearthwell-remodeling.pages.dev npm run lighthouse`. Full reports go to `lighthouse-reports/` (not committed).
