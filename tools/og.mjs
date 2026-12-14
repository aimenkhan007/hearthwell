// Makes the 1200x630 Open Graph (link preview) images in hearthwell-core/assets/og/,
// and the 180px Apple touch icon from the theme's favicon.svg.
//
// Each card is a small HTML page rendered in Chrome with the brand fonts, then saved
// as a JPEG, so the typography matches the site. Every card carries the
// "Demo company, fictional brand" label. Run: npm run og
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const plugin = join(root, 'wordpress/wp-content/plugins/hearthwell-core');
const outDir = join(plugin, 'assets/og');
const images = join(root, 'assets/images');
const fonts = join(root, 'node_modules/@fontsource-variable');

const projects = JSON.parse(readFileSync(join(plugin, 'seed/projects.json'), 'utf8'));
const areas = JSON.parse(readFileSync(join(plugin, 'seed/service-areas.json'), 'utf8'));
const after = (slug) => `project-${slug}-after.webp`;

const cards = [
	{ key: 'default', eyebrow: 'Hearthwell Remodeling', title: 'A clear price and a clear plan before we touch your home.', image: 'hero-kitchen.webp' },
	{ key: 'home', eyebrow: 'Greater Larkfield', title: 'Kitchen, bathroom and flooring remodeling', image: 'hero-kitchen.webp' },
	{ key: 'kitchen-remodeling', eyebrow: 'Service', title: 'Kitchen remodeling', image: 'service-kitchen.webp' },
	{ key: 'bathroom-remodeling', eyebrow: 'Service', title: 'Bathroom remodeling', image: 'service-bathroom.webp' },
	{ key: 'flooring', eyebrow: 'Service', title: 'Flooring installation', image: 'service-flooring.webp' },
	{ key: 'about', eyebrow: 'About us', title: 'One project lead, from first visit to final walkthrough', image: after('larkfield-modern-kitchen') },
	{ key: 'financing', eyebrow: 'Financing', title: 'Paying for a remodel, explained plainly', image: after('merrow-park-classic-kitchen') },
	{ key: 'contact', eyebrow: 'Contact', title: 'Request a free written quote', image: after('calder-springs-galley-kitchen') },
	{ key: 'estimate', eyebrow: 'Cost estimator', title: 'See a sample price range in two minutes', image: after('wren-hollow-farmhouse-kitchen') },
	{ key: 'projects', eyebrow: 'Projects', title: 'Twelve sample remodels across Greater Larkfield', image: after('wren-hollow-spa-bathroom') },
	...projects.map((p) => ({ key: `project-${p.slug}`, eyebrow: `Sample project · ${p.room}`, title: p.title, image: after(p.slug) })),
	...areas.map((a) => {
		const local = projects.find((p) => p.area === a.slug) || projects[0];
		return { key: `area-${a.slug}`, eyebrow: 'Service area', title: `Remodeling in ${a.title}`, image: after(local.slug) };
	}),
];

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fontUrl = (pkg, file) => pathToFileURL(join(fonts, pkg, 'files', file)).href;

const html = (card, imageUrl) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Fraunces; src: url("${fontUrl('fraunces', 'fraunces-latin-wght-normal.woff2')}") format("woff2"); font-weight: 300 900; }
@font-face { font-family: Inter; src: url("${fontUrl('inter', 'inter-latin-wght-normal.woff2')}") format("woff2"); font-weight: 300 800; }
* { box-sizing: border-box; margin: 0; }
body { width: 1200px; height: 630px; display: grid; grid-template-columns: 560px 640px; font-family: Inter, sans-serif; background: #1F3D36; overflow: hidden; }
.text { display: flex; flex-direction: column; padding: 56px 52px 48px 64px; color: #F7F1E6; }
.brand { display: flex; align-items: center; gap: 14px; font-family: Fraunces, serif; font-size: 30px; font-weight: 600; letter-spacing: -0.01em; }
.brand svg { width: 38px; height: 38px; }
.eyebrow { margin-top: auto; font-size: 20px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #F2C9AE; }
h1 { margin-top: 16px; font-family: Fraunces, serif; font-weight: 600; font-size: ${card.title.length > 44 ? 50 : 60}px; line-height: 1.08; letter-spacing: -0.015em; }
.label { margin-top: 36px; align-self: flex-start; padding: 10px 18px; border-radius: 999px; background: #E8DCC8; color: #16302A; font-size: 19px; font-weight: 600; }
.media { position: relative; }
.media img { width: 100%; height: 100%; object-fit: cover; display: block; }
.media::after { content: ""; position: absolute; inset: 0; box-shadow: inset 24px 0 40px -24px rgb(0 0 0 / 35%); }
</style></head><body>
<div class="text">
	<div class="brand"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 15 16 5l12 10v12H4z" fill="none" stroke="#F7F1E6" stroke-width="2.4" stroke-linejoin="round"/><path d="M16 15c2.6 2.4 3.6 4.3 3.6 6a3.6 3.6 0 0 1-7.2 0c0-1.7 1-3.6 3.6-6z" fill="#C4693D"/></svg>Hearthwell</div>
	<p class="eyebrow">${esc(card.eyebrow)}</p>
	<h1>${esc(card.title)}</h1>
	<p class="label">Demo company, fictional brand</p>
</div>
<div class="media"><img src="${imageUrl}" alt=""></div>
</body></html>`;

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
const tmp = join(root, 'node_modules/.cache/hearthwell-og');
mkdirSync(tmp, { recursive: true });

let bytes = 0;
for (const card of cards) {
	const file = join(tmp, `${card.key}.html`);
	writeFileSync(file, html(card, pathToFileURL(join(images, card.image)).href));
	await page.goto(pathToFileURL(file).href);
	await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
	const png = await page.screenshot({ type: 'png' });
	const jpg = await sharp(png).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
	writeFileSync(join(outDir, `${card.key}.jpg`), jpg);
	bytes += jpg.length;
}
await browser.close();
const icons = join(root, 'wordpress/wp-content/themes/hearthwell/assets/icons');
await sharp(join(icons, 'favicon.svg'), { density: 600 }).resize(180, 180).png({ compressionLevel: 9 }).toFile(join(icons, 'apple-touch-icon.png'));

console.log(`Wrote ${cards.length} Open Graph images to ${outDir.replace(root + '/', '')} (${Math.round(bytes / 1024)} KB in total)`);
