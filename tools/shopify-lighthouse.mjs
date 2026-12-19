// npm run lighthouse:shopify: Lighthouse on the Hearthwell Supply dev store (home, collection,
// product, cart), mobile and desktop. The store is password-protected, so it reuses the signed-in
// cookies saved by the Shopify Playwright setup (run `npm run test:shopify` first). Set
// SHOPIFY_STORE and, to measure an unpublished theme, SHOPIFY_THEME_ID.
//
// Each page and device runs RUNS times (default 1, to stay under Shopify's bot check); the run
// with the median performance score is reported. Writes docs/lighthouse/shopify.md and
// shopify-results.json, and the HTML reports to lighthouse-reports/shopify/ (git-ignored).
//
// Scores are real measurements of a password-protected dev store from this machine. While a
// theme is previewed, Shopify adds its preview bar, which counts against the scores.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { chromium } from '@playwright/test';
import { STATE } from '../tests-shopify/state.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const store = (process.env.SHOPIFY_STORE || 'hearthwell-supply.myshopify.com').replace(/^https?:\/\//, '');
const themeId = process.env.SHOPIFY_THEME_ID || '';
const runs = Number(process.env.RUNS || 1);

if (!existsSync(STATE)) {
  console.error('No signed-in store session. Run `npm run test:shopify` first (it enters the storefront password).');
  process.exit(1);
}
const cookies = JSON.parse(readFileSync(STATE, 'utf8')).cookies
  .filter((c) => store.endsWith(c.domain.replace(/^\./, '')) && !c.name.startsWith('cart'));

const pages = [
  ['Home', '/'],
  ['Collection', '/collections/flooring'],
  ['Product', '/products/hollis-engineered-oak-plank'],
  ['Cart', '/cart'],
];
const devices = ['mobile', 'desktop'];
const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'];
const METRICS = { 'largest-contentful-paint': 'LCP', 'cumulative-layout-shift': 'CLS', 'total-blocking-time': 'TBT' };

const url = (path) => {
  const u = new URL(path, `https://${store}`);
  if (themeId) u.searchParams.set('preview_theme_id', themeId);
  return u.href;
};

const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new', '--no-first-run'] });
// Put the signed-in cookies into this Chrome; Lighthouse then keeps them (disableStorageReset).
const cdp = await chromium.connectOverCDP(`http://127.0.0.1:${chrome.port}`);
await cdp.contexts()[0].addCookies(cookies);
const reportDir = join(root, 'lighthouse-reports/shopify');
mkdirSync(reportDir, { recursive: true });
const results = [];
try {
  for (const [label, path] of pages) {
    for (const device of devices) {
      const attempts = [];
      for (let i = 0; i < runs; i++) {
        const result = await lighthouse(
          url(path),
          { port: chrome.port, output: 'html', logLevel: 'error', onlyCategories: CATEGORIES, disableStorageReset: true },
          device === 'desktop' ? desktopConfig : undefined
        );
        if (/\/password|verif/i.test(result.lhr.finalDisplayedUrl) || result.lhr.runtimeError) {
          throw new Error(`${label} ${device}: ${result.lhr.runtimeError?.message || 'redirected to ' + result.lhr.finalDisplayedUrl}`);
        }
        attempts.push(result);
      }
      attempts.sort((a, b) => a.lhr.categories.performance.score - b.lhr.categories.performance.score);
      const { lhr, report } = attempts[Math.floor(attempts.length / 2)];
      const failing = (category) =>
        lhr.categories[category].auditRefs
          .map((ref) => lhr.audits[ref.id])
          .filter((a) => a.score !== null && a.score < 1 && !['informative', 'manual', 'notApplicable'].includes(a.scoreDisplayMode))
          .map((a) => a.id);
      const row = {
        page: label,
        path,
        device,
        scores: Object.fromEntries(CATEGORIES.map((c) => [c, Math.round(lhr.categories[c].score * 100)])),
        metrics: Object.fromEntries(Object.entries(METRICS).map(([id, short]) => [short, lhr.audits[id].displayValue])),
        failing: { accessibility: failing('accessibility'), 'best-practices': failing('best-practices'), seo: failing('seo') },
      };
      results.push(row);
      writeFileSync(join(reportDir, `${label.toLowerCase()}-${device}.html`), report);
      console.log(`${label.padEnd(11)} ${device.padEnd(8)} perf ${row.scores.performance}  a11y ${row.scores.accessibility}  bp ${row.scores['best-practices']}  seo ${row.scores.seo}  LCP ${row.metrics.LCP}  CLS ${row.metrics.CLS}  TBT ${row.metrics.TBT}`);
      for (const [c, list] of Object.entries(row.failing)) if (list.length) console.log(`  ${c}: ${list.join(', ')}`);
    }
  }
} finally {
  await cdp.close().catch(() => {});
  chrome.kill();
}

const version = (await import('lighthouse/package.json', { with: { type: 'json' } })).default.version;
const date = new Date().toISOString().slice(0, 10);
const table = (device) => [
  '| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |',
  '| --- | --- | --- | --- | --- | --- | --- | --- |',
  ...results.filter((r) => r.device === device).map((r) =>
    `| ${r.page} (\`${r.path}\`) | ${r.scores.performance} | ${r.scores.accessibility} | ${r.scores['best-practices']} | ${r.scores.seo} | ${r.metrics.LCP} | ${r.metrics.CLS} | ${r.metrics.TBT} |`),
].join('\n');
const issues = results.filter((r) => Object.values(r.failing).some((l) => l.length));

const md = `# Lighthouse results: Hearthwell Supply (Shopify)

Measured on ${date} with Lighthouse ${version} against the password-protected development store${themeId ? ', previewing the unpublished Hearthwell theme' : ''}, from the developer's Mac. Each page and device ran ${runs} time${runs > 1 ? 's' : ''}${runs > 1 ? '; the table shows the median run' : ''}. Mobile uses Lighthouse's simulated slow 4G and mid-range phone; desktop uses its desktop preset.

Things outside the theme that count against these scores: Shopify's own storefront scripts${themeId ? ' and the theme preview bar (its iframe has no title, which is the `frame-title` accessibility audit below; visitors to a published theme never see it)' : ''}, and the development store's password protection (Shopify marks password-protected stores \`noindex\`, so SEO can lose points for that). Shopify also loads its Shop sign-in from \`shop.app\`, which sets third-party cookies; when Lighthouse catches it, best practices lose points (\`third-party-cookies\`, \`inspector-issues\`). These are real measurements from one machine.

## Mobile

${table('mobile')}

## Desktop

${table('desktop')}

## Audits below full marks

${issues.length ? issues.map((r) => `- ${r.page}, ${r.device}: ${Object.entries(r.failing).filter(([, l]) => l.length).map(([c, l]) => `${c}: ${l.join(', ')}`).join('; ')}`).join('\n') : 'None in accessibility, best practices or SEO.'}

Rerun with \`npm run lighthouse:shopify\` (after \`npm run test:shopify\` has signed in).
`;
mkdirSync(join(root, 'docs/lighthouse'), { recursive: true });
writeFileSync(join(root, 'docs/lighthouse/shopify.md'), md);
writeFileSync(join(root, 'docs/lighthouse/shopify-results.json'), JSON.stringify({ date, lighthouse: version, runs, themeId: themeId || null, results }, null, 2) + '\n');
console.log('\nWrote docs/lighthouse/shopify.md and shopify-results.json');
