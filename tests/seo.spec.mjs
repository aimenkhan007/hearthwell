// Search and sharing checks on every page in the sitemap of the static export.
import { expect, test } from '@playwright/test';
import { sitemapPaths } from './helpers.mjs';

test('every sitemap page has unique titles and descriptions, canonical, Open Graph, structured data and the one demo notice in the footer', async ({ page, request, baseURL }) => {
	const paths = await sitemapPaths(request);
	expect(paths.length).toBeGreaterThanOrEqual(25);
	expect(paths).not.toContain('/contact/thanks/');

	const titles = new Map();
	const descriptions = new Map();
	for (const path of paths) {
		await page.goto(path);
		const head = await page.evaluate(() => ({
			title: document.title,
			description: document.querySelector('meta[name="description"]')?.content || '',
			canonical: document.querySelector('link[rel="canonical"]')?.href || '',
			robots: document.querySelector('meta[name="robots"]')?.content || '',
			og: Object.fromEntries([...document.querySelectorAll('meta[property^="og:"]')].map((m) => [m.getAttribute('property'), m.content])),
			lang: document.documentElement.lang,
			h1: document.querySelectorAll('h1').length,
			demo: document.querySelectorAll('[data-demo-notice]').length === 1 && document.querySelector('.site-footer [data-demo-notice]')?.textContent.trim() === 'Hearthwell is a demo project with a fictional brand.',
			labels: /\b(stock photo|illustrative|sample content|sample project)\b/i.test(document.body.innerText),
			jsonld: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent),
			crumbs: [...document.querySelectorAll('nav.breadcrumbs li')].map((li) => li.textContent.trim()),
		}));

		expect.soft(head.title.length, `${path} title length: ${head.title}`).toBeLessThanOrEqual(65);
		expect.soft(head.description.length, `${path} description length: ${head.description}`).toBeGreaterThanOrEqual(110);
		expect.soft(head.description.length, `${path} description length: ${head.description}`).toBeLessThanOrEqual(160);
		expect.soft(head.canonical, `${path} canonical`).toBe(baseURL + path);
		expect.soft(head.robots, `${path} robots`).not.toContain('noindex');
		expect.soft(head.og['og:url'], `${path} og:url`).toBe(baseURL + path);
		expect.soft(head.og['og:title'] && head.og['og:description'], `${path} og title and description`).toBeTruthy();
		const og = await request.get(new URL(head.og['og:image']).pathname);
		expect.soft(og.status(), `${path} og:image ${head.og['og:image']}`).toBe(200);
		expect.soft(head.lang, `${path} lang`).toBe('en-US');
		expect.soft(head.h1, `${path} h1 count`).toBe(1);
		expect.soft(head.demo, `${path} one demo notice, in the footer`).toBe(true);
		expect.soft(head.labels, `${path} no per-section demo or stock labels`).toBe(false);

		const raw = head.jsonld.join('\n');
		expect.soft(raw, `${path} has no ratings or reviews in structured data`).not.toMatch(/aggregateRating|"review"|"Review"/);
		const graph = head.jsonld.map((s) => JSON.parse(s)).flatMap((d) => d['@graph'] || [d]);
		const types = graph.map((n) => n['@type']);
		expect.soft(types, `${path} schema types`).toEqual(expect.arrayContaining(['HomeAndConstructionBusiness', 'WebSite']));
		expect.soft(graph.find((n) => n['@type'] === 'HomeAndConstructionBusiness').description, `${path} business marked as demo`).toMatch(/Fictional demo/);
		if (path !== '/') {
			const list = graph.find((n) => n['@type'] === 'BreadcrumbList');
			expect.soft(list, `${path} BreadcrumbList`).toBeTruthy();
			expect.soft(list?.itemListElement.map((i) => i.name), `${path} breadcrumbs match the visible ones`).toEqual(head.crumbs);
		}
		if (['/kitchen-remodeling/', '/bathroom-remodeling/', '/flooring/'].includes(path)) expect.soft(types, `${path} Service`).toContain('Service');
		if (path.startsWith('/service-areas/')) expect.soft(types.filter((t) => t === 'Service').length, `${path} city services`).toBe(3);

		titles.set(head.title, [...(titles.get(head.title) || []), path]);
		descriptions.set(head.description, [...(descriptions.get(head.description) || []), path]);
	}
	expect([...titles.values()].filter((p) => p.length > 1), 'duplicate titles').toEqual([]);
	expect([...descriptions.values()].filter((p) => p.length > 1), 'duplicate descriptions').toEqual([]);
});

test('robots.txt, sitemap, 404 and noindex rules', async ({ page, request, baseURL }) => {
	const robots = await (await request.get('/robots.txt')).text();
	expect(robots).toContain(`Sitemap: ${baseURL}/wp-sitemap.xml`);

	const missing = await request.get('/no-such-page/');
	expect(missing.status()).toBe(404);
	expect(await missing.text()).toContain('Hearthwell is a demo project with a fictional brand.');

	await page.goto('/contact/thanks/');
	expect(await page.getAttribute('meta[name="robots"]', 'content')).toContain('noindex');
});

test('each city page has its own intro', async ({ page }) => {
	const intros = [];
	for (const city of ['larkfield', 'wren-hollow', 'calder-springs', 'merrow-park']) {
		await page.goto(`/service-areas/${city}/`);
		intros.push((await page.textContent('.area-layout__lead')).trim());
	}
	expect(new Set(intros).size).toBe(4);
	// No sentence is shared between two cities.
	const sentences = intros.flatMap((t) => t.split(/(?<=\.)\s+/));
	expect(new Set(sentences).size).toBe(sentences.length);
});

test('images are lazy below the fold, eager and high priority for the hero, with sizes', async ({ page }) => {
	await page.goto('/kitchen-remodeling/');
	const hero = page.locator('.hw-hero img').first();
	expect(await hero.getAttribute('loading')).toBe('eager');
	expect(await hero.getAttribute('fetchpriority')).toBe('high');
	const report = await page.$$eval('img', (imgs) => imgs.map((i) => ({ src: i.currentSrc || i.src, loading: i.loading, width: i.getAttribute('width'), height: i.getAttribute('height'), srcset: Boolean(i.srcset) })));
	for (const img of report) {
		expect.soft(img.width && img.height, `width and height on ${img.src}`).toBeTruthy();
		expect.soft(/\.webp(\?|$)/.test(img.src), `WebP: ${img.src}`).toBe(true);
	}
	expect(report.filter((i) => i.loading === 'lazy').length).toBeGreaterThan(3);
});

test('reduced motion: no animation libraries are downloaded', async ({ browser }) => {
	const context = await browser.newContext({ reducedMotion: 'reduce' });
	const page = await context.newPage();
	const chunks = [];
	page.on('request', (r) => r.url().includes('/chunks/motion-') && chunks.push(r.url()));
	await page.goto('/');
	await page.waitForLoadState('load');
	await page.waitForTimeout(2500);
	expect(chunks).toEqual([]);
	await context.close();
});
