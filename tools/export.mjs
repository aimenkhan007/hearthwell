// npm run export: builds the static copy of the WordPress site in static/.
//
// Starts a logged-out WordPress Playground, crawls every page from the home page and
// the XML sitemap, saves pages and the files they use (CSS, JS, fonts, images,
// sitemap, robots.txt, 404 page), then rewrites the Playground address to SITE_URL.
// This replaces a WordPress export plugin: it runs from npm, needs no admin screen
// and gives the same result every time.
//
//   SITE_URL   address the copy will live at (default http://localhost:8080)
//   OUT        output folder (default static)
//   EXPORT_PORT  Playground port while exporting (default 9402)
//   EXPORT_FROM  crawl a logged-out site that is already running instead
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { formSettings, startPlayground } from './lib/playground.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const siteUrl = (process.env.SITE_URL || 'http://localhost:8080').replace(/\/+$/, '');
const outDir = join(root, process.env.OUT || 'static');
const port = Number(process.env.EXPORT_PORT || 9402);

const SKIP = [/^\/wp-admin/, /^\/wp-login\.php/, /^\/wp-json/, /^\/xmlrpc\.php/, /^\/wp-cron\.php/, /\/feed\/?$/, /^\/wp-sitemap-users/, /^\/wp-sitemap-taxonomies/, /\/embed\/?$/];
const TEXT = /^(text\/|application\/(javascript|json|xml|ld\+json)|image\/svg)/;

// EXPORT_FROM reuses a logged-out site that is already running (faster while iterating).
const wp = process.env.EXPORT_FROM
	? { url: process.env.EXPORT_FROM.replace(/\/+$/, ''), stop: () => {}, forms: formSettings(root) }
	: (console.log('Starting a logged-out WordPress Playground for the export…'), await startPlayground({ root, port, login: false, stdio: 'pipe' }));
const origin = wp.url;
const originEscaped = origin.replace(/\//g, '\\/');
const siteEscaped = siteUrl.replace(/\//g, '\\/');
console.log(`Forms in the export: ${wp.forms.HEARTHWELL_FORM_ENDPOINT ? 'live (endpoint set)' : 'demo mode'}`);

const seen = new Set();
const queue = [];
const stats = { pages: 0, files: 0, bytes: 0, missing: [] };

const enqueue = (raw, base) => {
	let url;
	try {
		url = new URL(raw.replace(/\\\//g, '/').replace(/&amp;/g, '&').replace(/&#0?38;/g, '&'), base);
	} catch {
		return;
	}
	if (url.origin !== origin) return;
	url.hash = '';
	if (SKIP.some((re) => re.test(url.pathname))) return;
	const key = url.pathname + url.search;
	// Pages with a query string are views of other pages (filters, ?p=): skip them.
	if (url.search && !/\.[a-z0-9]+$/i.test(url.pathname)) return;
	if (seen.has(key)) return;
	seen.add(key);
	queue.push(url.href);
};

const discover = (text, base, type) => {
	// Absolute links, plain and JSON-escaped.
	const absolute = new RegExp(`${origin.replace(/[.:/]/g, '\\$&')}[^"'\\s<>()\\\\]*|${originEscaped.replace(/[.:/\\]/g, '\\$&')}[^"'\\s<>()]*`, 'g');
	for (const match of text.match(absolute) || []) enqueue(match, base);
	// Relative references in CSS and in esbuild's dynamic imports.
	if (/css/.test(type)) for (const [, ref] of text.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) if (!ref.startsWith('data:')) enqueue(ref, base);
	if (/javascript/.test(type)) for (const [, ref] of text.matchAll(/["'](\.{1,2}\/[^"']+\.(?:js|css))["']/g)) enqueue(ref, base);
	if (/html/.test(type)) for (const [, ref] of text.matchAll(/(?:href|src)=["'](\/[^"'/][^"']*)["']/g)) enqueue(ref, base);
};

const fileFor = (url, type) => {
	let path = decodeURIComponent(new URL(url).pathname);
	if (path.endsWith('/')) path += 'index.html';
	else if (!posix.extname(path) && /html/.test(type)) path += '/index.html';
	return join(outDir, path);
};

const rewrite = (text) => text.split(origin).join(siteUrl).split(originEscaped).join(siteEscaped).split(encodeURIComponent(origin)).join(encodeURIComponent(siteUrl));

const save = (file, body) => {
	mkdirSync(dirname(file), { recursive: true });
	writeFileSync(file, body);
	stats.files++;
	stats.bytes += body.length;
};

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const retries = new Map();

try {
	// Playground answers its very first request with a one-time redirect (it clears a
	// login cookie), so make that request before crawling.
	await fetch(origin + '/', { redirect: 'manual' });

	for (const start of ['/', '/robots.txt', '/wp-sitemap.xml']) enqueue(start, origin);

	while (queue.length) {
		const url = queue.shift();
		const res = await fetch(url, { redirect: 'manual' });
		if (res.status >= 300 && res.status < 400) {
			const target = new URL(res.headers.get('location') || url, url);
			target.hash = '';
			if (target.href === url && (retries.get(url) || 0) < 3) {
				retries.set(url, (retries.get(url) || 0) + 1);
				queue.unshift(url);
			} else {
				enqueue(target.href, url);
			}
			continue;
		}
		if (!res.ok) {
			stats.missing.push(`${res.status} ${url.replace(origin, '')}`);
			continue;
		}
		const type = res.headers.get('content-type') || '';
		if (TEXT.test(type)) {
			const text = await res.text();
			if (/html/.test(type) && text.includes('id="wpadminbar"')) throw new Error(`Logged-in page in the export (admin bar found): ${url}`);
			discover(text, url, type);
			save(fileFor(url, type), Buffer.from(rewrite(text)));
			if (/html/.test(type)) stats.pages++;
		} else {
			save(fileFor(url, type), Buffer.from(await res.arrayBuffer()));
		}
	}

	// The not-found page: Cloudflare Pages serves 404.html with a 404 status.
	const notFound = await fetch(`${origin}/hearthwell-export-missing-page/`);
	const notFoundHtml = await notFound.text();
	discover(notFoundHtml, origin, 'text/html');
	save(join(outDir, '404.html'), Buffer.from(rewrite(notFoundHtml)));
	while (queue.length) {
		const url = queue.shift();
		const res = await fetch(url);
		if (res.ok) save(fileFor(url, res.headers.get('content-type') || ''), Buffer.from(await res.arrayBuffer()));
	}

	// Cache rules for Cloudflare Pages (tools/serve.mjs applies the same ones).
	save(
		join(outDir, '_headers'),
		Buffer.from(
			[
				'/*',
				'  X-Content-Type-Options: nosniff',
				'  Referrer-Policy: strict-origin-when-cross-origin',
				'/wp-content/themes/hearthwell/dist/chunks/*',
				'  Cache-Control: public, max-age=31536000, immutable',
				'/wp-content/*',
				'  Cache-Control: public, max-age=604800',
				'/wp-includes/*',
				'  Cache-Control: public, max-age=604800',
				'',
			].join('\n')
		)
	);
} finally {
	wp.stop();
}

console.log(`Exported ${stats.pages} pages and ${stats.files} files (${(stats.bytes / 1048576).toFixed(1)} MB) to ${outDir.replace(root + '/', '')}/ for ${siteUrl}`);
if (stats.missing.length) {
	console.log(`Links that did not load (${stats.missing.length}):\n  ${stats.missing.join('\n  ')}`);
	process.exitCode = 1;
}
