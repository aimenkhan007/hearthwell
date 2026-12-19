// Makes the 1200x630 Open Graph (link preview) images in hearthwell-core/assets/og/,
// and the 180px Apple touch icon from the theme's favicon.svg.
//
// Each card is a small HTML page rendered in Chrome with the brand fonts and a real photo
// from assets/images, then saved as a JPEG, so the typography matches the site. The page
// descriptions (shown next to the card) say the company is fictional. Run: npm run og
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
const photo = (name) => `${name}.webp`;
const projectPhoto = (p) => photo(p.photo);

const cards = [
	{ key: 'default', eyebrow: 'Hearthwell Remodeling', title: 'Big remodels. A clear price before we start.', image: photo('hero') },
	{ key: 'home', eyebrow: 'Greater Larkfield', title: 'Kitchen, bathroom and flooring remodeling', image: photo('hero') },
	{ key: 'kitchen-remodeling', eyebrow: 'Service', title: 'Kitchen remodeling', image: photo('kitchen-1') },
	{ key: 'bathroom-remodeling', eyebrow: 'Service', title: 'Bathroom remodeling', image: photo('bathroom-2') },
	{ key: 'flooring', eyebrow: 'Service', title: 'Flooring installation', image: photo('flooring-2') },
	{ key: 'about', eyebrow: 'About us', title: 'One project lead, from first visit to final walkthrough', image: photo('crew-1') },
	{ key: 'financing', eyebrow: 'Financing', title: 'Paying for a remodel, explained plainly', image: photo('living-2') },
	{ key: 'contact', eyebrow: 'Contact', title: 'Get a free written quote', image: photo('living-3') },
	{ key: 'estimate', eyebrow: 'Cost estimator', title: 'See a price range in two minutes', image: photo('living-6') },
	{ key: 'projects', eyebrow: 'Projects', title: 'Kitchens, bathrooms and floors across Greater Larkfield', image: photo('kitchen-3') },
	{ key: 'photo-credits', eyebrow: 'Photo credits', title: 'Who took the photos on this site', image: photo('crew-3') },
	...projects.map((p) => ({ key: `project-${p.slug}`, eyebrow: `Project · ${p.room}`, title: p.title, image: projectPhoto(p) })),
	...areas.map((a) => ({ key: `area-${a.slug}`, eyebrow: 'Service area', title: `Remodeling in ${a.title}`, image: photo(a.photo) })),
];

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fontUrl = (pkg, file) => pathToFileURL(join(fonts, pkg, 'files', file)).href;

const html = (card, imageUrl) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Bricolage; src: url("${fontUrl('bricolage-grotesque', 'bricolage-grotesque-latin-wght-normal.woff2')}") format("woff2"); font-weight: 200 800; }
@font-face { font-family: Inter; src: url("${fontUrl('inter', 'inter-latin-wght-normal.woff2')}") format("woff2"); font-weight: 300 800; }
* { box-sizing: border-box; margin: 0; }
body { position: relative; width: 1200px; height: 630px; font-family: Inter, sans-serif; background: #0E0E0E; overflow: hidden; color: #FAF7F0; }
.media { position: absolute; inset: 0; }
.media img { width: 100%; height: 100%; object-fit: cover; display: block; }
.media::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, rgb(14 14 14 / 0.92) 0%, rgb(14 14 14 / 0.78) 45%, rgb(14 14 14 / 0.25) 100%); }
.text { position: relative; display: flex; flex-direction: column; height: 100%; padding: 56px 64px; max-width: 820px; }
.brand { display: flex; align-items: center; gap: 14px; font-family: Bricolage, sans-serif; font-size: 34px; font-weight: 800; letter-spacing: -0.04em; }
.brand svg { width: 52px; height: 52px; }
.eyebrow { margin-top: auto; display: flex; align-items: center; gap: 14px; font-size: 20px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #FFC400; }
.eyebrow::before { content: ""; width: 40px; height: 4px; border-radius: 4px; background: #FFC400; }
h1 { margin-top: 18px; font-family: Bricolage, sans-serif; font-weight: 800; font-size: ${card.title.length > 44 ? 62 : 76}px; line-height: 0.98; letter-spacing: -0.045em; }
.bar { position: absolute; left: 0; right: 0; bottom: 0; height: 14px; background: #FFC400; }
</style></head><body>
<div class="media"><img src="${imageUrl}" alt=""></div>
<div class="text">
	<div class="brand"><svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="9" fill="#FFC400"/><path d="M8 19.2 20 9.4l12 9.8V31a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V19.2Z" fill="none" stroke="#0E0E0E" stroke-width="2.6" stroke-linejoin="round"/><path d="M20 29.2c-2.7 0-4.5-1.8-4.5-4.1 0-2.3 2-3.6 2.9-5.8.4 1.4 1.3 2.1 2.2 2.4.3-1.5.9-2.7 2.1-3.6.2 2.5 1.9 3.8 1.9 6.9 0 2.4-1.8 4.2-4.6 4.2Z" fill="#0E0E0E"/></svg>Hearthwell</div>
	<p class="eyebrow">${esc(card.eyebrow)}</p>
	<h1>${esc(card.title)}</h1>
</div>
<div class="bar"></div>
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
