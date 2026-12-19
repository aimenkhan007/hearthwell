// JS budget: the gzip size of every script the exported home page can load: each <script src>
// in static/index.html, plus every module those scripts import, including the motion chunk
// that loads later. Budget from the redesign brief: under 150 KB gzipped. Run after npm run export.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import path from 'node:path';

const BUDGET = 150 * 1024;
const staticDir = path.resolve('static');
const pages = { home: 'index.html', quote: 'contact/index.html', kitchen: 'kitchen-remodeling/index.html' };
if (!existsSync(path.join(staticDir, 'index.html'))) {
	console.error('No static/index.html: run npm run export first.');
	process.exit(1);
}

const local = (src) => {
	const url = new URL(src, 'http://site.test/');
	if (url.host !== 'site.test' && !/localhost|pages\.dev/.test(url.host)) return null;
	return path.join(staticDir, decodeURIComponent(url.pathname));
};

function walk(file, seen, later) {
	if (seen.has(file) || !existsSync(file)) return;
	seen.set(file, later);
	const src = readFileSync(file, 'utf8');
	for (const m of src.matchAll(/(import\s*\(\s*|from\s*|import\s*)["'`](\.{1,2}\/[^"'`]+\.js)["'`]/g)) {
		walk(path.normalize(path.join(path.dirname(file), m[2])), seen, later || m[1].startsWith('import('));
	}
}

const out = {};
let failed = false;
for (const [name, html] of Object.entries(pages)) {
	const doc = readFileSync(path.join(staticDir, html), 'utf8');
	const seen = new Map();
	for (const m of doc.matchAll(/<script[^>]+src=["']([^"']+)["']/g)) {
		const file = local(m[1].replace(/&#038;|&amp;/g, '&').split('?')[0]);
		if (file) walk(file, seen, false);
	}
	let initial = 0;
	let total = 0;
	const files = [];
	for (const [file, later] of seen) {
		const gz = gzipSync(readFileSync(file), { level: 9 }).length;
		total += gz;
		if (!later) initial += gz;
		files.push({ file: path.relative(staticDir, file), gzip: gz, loadedLater: later });
	}
	out[name] = { initialGzip: initial, totalGzip: total, files };
	console.log(`${name.padEnd(8)} ${files.length} files · first load ${(initial / 1024).toFixed(1)} KB gz · with the motion chunk ${(total / 1024).toFixed(1)} KB gz`);
	if (name === 'home' && total > BUDGET) failed = true;
}
mkdirSync('docs', { recursive: true });
writeFileSync('docs/js-budget.json', JSON.stringify(out, null, 2) + '\n');
console.log(failed ? 'FAIL: home page JS over 150 KB gzipped' : 'OK: home page JS under 150 KB gzipped, counting everything it can load');
process.exit(failed ? 1 : 0);
