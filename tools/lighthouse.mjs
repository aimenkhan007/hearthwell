// npm run lighthouse: Lighthouse on the static export, one page per page type,
// mobile and desktop. Each page and device runs RUNS times (default 3); the run with
// the median performance score is reported, so one slow run does not decide the
// result. Writes docs/lighthouse/README.md and results.json, and the full HTML
// reports to lighthouse-reports/ (git-ignored).
//
// BASE_URL=https://… runs it on the published site instead (no local server) and
// writes docs/lighthouse/live.md and live-results.json.
//
// Scores depend on this machine; they are real measurements, not targets.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { serve } from './serve.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT || 8080);
const live = (process.env.BASE_URL || '').replace(/\/+$/, '');
const base = live || `http://localhost:${port}`;
const runs = Number(process.env.RUNS || 3);

const pages = [
	['Home', '/'],
	['Service page', '/kitchen-remodeling/'],
	['Cost estimator', '/estimate/'],
	['Contact and quote form', '/contact/'],
	['Projects list', '/projects/'],
	['Project', '/projects/wren-hollow-spa-bathroom/'],
	['City page', '/service-areas/merrow-park/'],
	['Content page', '/financing/'],
];
const devices = ['mobile', 'desktop'];
const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'];
const METRICS = {
	'first-contentful-paint': 'FCP',
	'largest-contentful-paint': 'LCP',
	'total-blocking-time': 'TBT',
	'cumulative-layout-shift': 'CLS',
	'speed-index': 'SI',
};

const server = live ? null : await serve({ port, quiet: true });
const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new', '--no-first-run'] });
const reportDir = join(root, 'lighthouse-reports', live ? 'live' : '');
mkdirSync(reportDir, { recursive: true });

const results = [];
try {
	for (const [label, path] of pages) {
		for (const device of devices) {
			const attempts = [];
			for (let i = 0; i < runs; i++) {
				const result = await lighthouse(
					base + path,
					{ port: chrome.port, output: 'html', logLevel: 'error', onlyCategories: CATEGORIES },
					device === 'desktop' ? desktopConfig : undefined
				);
				attempts.push(result);
			}
			attempts.sort((a, b) => a.lhr.categories.performance.score - b.lhr.categories.performance.score);
			const median = attempts[Math.floor(attempts.length / 2)];
			const lhr = median.lhr;
			const failing = (category) =>
				lhr.categories[category].auditRefs
					.map((ref) => lhr.audits[ref.id])
					.filter((a) => a.score !== null && a.score < 1 && a.scoreDisplayMode !== 'informative' && a.scoreDisplayMode !== 'manual' && a.scoreDisplayMode !== 'notApplicable')
					.map((a) => a.id);
			const row = {
				page: label,
				path,
				device,
				scores: Object.fromEntries(CATEGORIES.map((c) => [c, Math.round(lhr.categories[c].score * 100)])),
				performanceRuns: attempts.map((a) => Math.round(a.lhr.categories.performance.score * 100)).sort((a, b) => a - b),
				metrics: Object.fromEntries(Object.entries(METRICS).map(([id, short]) => [short, lhr.audits[id].displayValue])),
				failing: { accessibility: failing('accessibility'), 'best-practices': failing('best-practices'), seo: failing('seo') },
			};
			results.push(row);
			const name = `${path.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'home'}-${device}.html`;
			writeFileSync(join(reportDir, name), median.report);
			console.log(`${label.padEnd(24)} ${device.padEnd(8)} perf ${row.scores.performance} (runs ${row.performanceRuns.join('/')})  a11y ${row.scores.accessibility}  bp ${row.scores['best-practices']}  seo ${row.scores.seo}  LCP ${row.metrics.LCP}  CLS ${row.metrics.CLS}  TBT ${row.metrics.TBT}${row.failing.accessibility.length ? '  a11y issues: ' + row.failing.accessibility.join(', ') : ''}`);
		}
	}
} finally {
	chrome.kill();
	server?.close();
}

const version = results.length ? (await import('lighthouse/package.json', { with: { type: 'json' } })).default.version : '';
const date = new Date().toISOString().slice(0, 10);
const table = (device) =>
	[
		'| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |',
		'| --- | --- | --- | --- | --- | --- | --- | --- |',
		...results
			.filter((r) => r.device === device)
			.map((r) => `| ${r.page} (\`${r.path}\`) | ${r.scores.performance} | ${r.scores.accessibility} | ${r.scores['best-practices']} | ${r.scores.seo} | ${r.metrics.LCP} | ${r.metrics.CLS} | ${r.metrics.TBT} |`),
	].join('\n');
const issues = results.filter((r) => Object.values(r.failing).some((list) => list.length));

const md = `# Lighthouse results${live ? ': published site' : ''}

Measured on ${date} with Lighthouse ${version} ${live ? `on the published site, ${live}, from the developer's Mac` : "on the static export (`npm run export`, served by `npm run serve` with gzip), on the developer's Mac"}. Each page and device ran ${runs} time${runs > 1 ? 's' : ''}; the table shows the run with the median performance score. Mobile uses Lighthouse's default simulated slow 4G and mid-range phone; desktop uses its desktop preset.

These are real measurements from one machine${live ? ' over a home connection' : '. Scores on the live host will differ a little'}.

## Mobile

${table('mobile')}

## Desktop

${table('desktop')}

## Audits below full marks

${issues.length ? issues.map((r) => `- ${r.page}, ${r.device}: ${Object.entries(r.failing).filter(([, l]) => l.length).map(([c, l]) => `${c}: ${l.join(', ')}`).join('; ')}`).join('\n') : 'None in accessibility, best practices or SEO.'}

Rerun with ${live ? '`BASE_URL=' + live + ' npm run lighthouse`' : '`npm run export && npm run lighthouse`'}. Full reports go to \`lighthouse-reports/\` (not committed).
`;
mkdirSync(join(root, 'docs/lighthouse'), { recursive: true });
const [mdName, jsonName] = live ? ['live.md', 'live-results.json'] : ['README.md', 'results.json'];
writeFileSync(join(root, 'docs/lighthouse', mdName), md);
writeFileSync(join(root, 'docs/lighthouse', jsonName), JSON.stringify({ date, lighthouse: version, base, runs, results }, null, '\t') + '\n');
console.log(`\nWrote docs/lighthouse/${mdName} and ${jsonName}`);
