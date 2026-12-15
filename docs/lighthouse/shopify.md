# Lighthouse results: Hearthwell Supply (Shopify)

Measured on 2026-12-15 with Lighthouse 13.8.0 against the password-protected development store, previewing the unpublished Hearthwell theme, from the developer's Mac. Each page and device ran 1 time. Mobile uses Lighthouse's simulated slow 4G and mid-range phone; desktop uses its desktop preset.

Things outside the theme that count against these scores: Shopify's own storefront scripts and the theme preview bar (its iframe has no title, which is the `frame-title` accessibility audit below; visitors to a published theme never see it), and the development store's password protection (Shopify marks password-protected stores `noindex`, so SEO can lose points for that). Shopify also loads its Shop sign-in from `shop.app`, which sets third-party cookies; when Lighthouse catches it, best practices lose points (`third-party-cookies`, `inspector-issues`). These are real measurements from one machine.

## Mobile

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Home (`/`) | 97 | 96 | 77 | 100 | 1.5 s | 0 | 200 ms |
| Collection (`/collections/flooring`) | 100 | 96 | 100 | 100 | 1.3 s | 0 | 60 ms |
| Product (`/products/hollis-engineered-oak-plank`) | 100 | 97 | 100 | 100 | 1.3 s | 0 | 50 ms |
| Cart (`/cart`) | 99 | 96 | 100 | 100 | 1.0 s | 0 | 90 ms |

## Desktop

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Home (`/`) | 100 | 96 | 100 | 100 | 0.3 s | 0 | 0 ms |
| Collection (`/collections/flooring`) | 100 | 97 | 100 | 100 | 0.3 s | 0 | 0 ms |
| Product (`/products/hollis-engineered-oak-plank`) | 100 | 97 | 100 | 100 | 0.3 s | 0 | 0 ms |
| Cart (`/cart`) | 100 | 96 | 100 | 100 | 0.3 s | 0 | 0 ms |

## Audits below full marks

- Home, mobile: accessibility: frame-title; best-practices: third-party-cookies, inspector-issues
- Home, desktop: accessibility: frame-title
- Collection, mobile: accessibility: frame-title
- Collection, desktop: accessibility: frame-title
- Product, mobile: accessibility: frame-title
- Product, desktop: accessibility: frame-title
- Cart, mobile: accessibility: frame-title
- Cart, desktop: accessibility: frame-title

Rerun with `npm run lighthouse:shopify` (after `npm run test:shopify` has signed in).
