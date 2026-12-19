// Turns the Pixabay originals (npm run photos:fetch) into the files the sites use:
//  - assets/images/<slot>.webp: one WebP per photo for the WordPress seed (WordPress makes the
//    smaller srcset sizes itself on import). Wide photos are cropped to 3:2, square ones to 1:1.
//  - the finish picker's material textures in hearthwell-core/assets/finish-picker/ (real wood,
//    stone and tile photos; painted-cabinet samples are the wood photo tinted to the paint colour)
//  - assets/images/manifest.json with size and alt text for every photo
// Every WebP is at most 200 KB: quality steps down until it fits.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const originals = path.join(root, 'assets/photos/originals');
const out = path.join(root, 'assets/images');
const picker = path.join(root, 'wordpress/wp-content/plugins/hearthwell-core/assets/finish-picker');
const MAX = 200 * 1024;
const shot = JSON.parse(await fs.readFile(path.join(root, 'assets/photos/shotlist.json'), 'utf8'));
const finishes = JSON.parse(await fs.readFile(path.join(root, 'wordpress/wp-content/plugins/hearthwell-core/data/finishes.json'), 'utf8'));

export async function webp(pipeline, file) {
	// Quality steps down first; a very detailed photo is then scaled down 10% at a time.
	let p = pipeline;
	for (let scale = 1; scale > 0.5; scale -= 0.1) {
		if (scale < 1) {
			const { info } = await pipeline.clone().toBuffer({ resolveWithObject: true });
			p = sharp(await pipeline.clone().toBuffer()).resize(Math.round(info.width * scale));
		}
		for (const quality of [82, 76, 70, 64, 58]) {
			const buf = await p.clone().webp({ quality, effort: 5 }).toBuffer();
			if (buf.length <= MAX) {
				await fs.writeFile(file, buf);
				return buf.length;
			}
		}
	}
	throw new Error(`could not fit ${file} under 200 KB`);
}

// Old illustrations go: every image in the sites is a photo now.
for (const f of await fs.readdir(out).catch(() => [])) if (f.endsWith('.webp')) await fs.rm(path.join(out, f));
for (const f of await fs.readdir(picker).catch(() => [])) if (f.endsWith('.webp')) await fs.rm(path.join(picker, f));
await fs.mkdir(out, { recursive: true });
await fs.mkdir(picker, { recursive: true });

const manifest = {};
const sizes = [];
for (const slot of shot.slots) {
	if (slot.key.startsWith('store-')) continue; // store-only photos are used by the Shopify seed
	const src = path.join(originals, `${slot.key}.jpg`);
	const meta = await sharp(src).metadata();
	const ratio = slot.kind === 'square' ? 1 : 3 / 2;
	const w = Math.min(1280, meta.width, Math.round(meta.height * ratio));
	const h = Math.round(w / ratio);
	const file = path.join(out, `${slot.key}.webp`);
	const bytes = await webp(sharp(src).resize(w, h, { fit: 'cover', position: sharp.strategy.attention }), file);
	const real = await sharp(file).metadata();
	manifest[slot.key] = { width: real.width, height: real.height, alt: slot.alt };
	sizes.push(bytes);
}

// Finish picker textures, 800x500.
const tex = (file) => sharp(path.join(originals, file)).resize(800, 500, { fit: 'cover' });
// Colour × grain: the photo's grain lifted into the light range, then a solid colour multiplied over it.
const tinted = async (file, hex) => {
	const grain = await tex(file).grayscale().linear(0.4, 150).toBuffer();
	const colour = await sharp({ create: { width: 800, height: 500, channels: 3, background: hex } }).png().toBuffer();
	return sharp(grain).composite([{ input: colour, blend: 'multiply' }]);
};
const sources = {
	'counter-white-quartz': tex('countertops.jpg'),
	'counter-charcoal': await tinted('countertops.jpg', '#4A4C4E'),
	'counter-butcher-block': tex('mat-wood-1.jpg').rotate(90).resize(800, 500, { fit: 'cover' }),
	'floor-light-oak': tex('mat-wood-1.jpg'),
	'floor-walnut': tex('mat-wood-3.jpg'),
	'floor-slate-tile': tex('mat-tile-3.jpg').modulate({ brightness: 0.6 }),
};
const cabinets = finishes.groups.find((g) => g.key === 'cabinets');
for (const o of cabinets.options) sources[`cabinets-${o.slug}`] = await tinted('mat-wood-1.jpg', o.swatch);
for (const [name, p] of Object.entries(sources)) sizes.push(await webp(p, path.join(picker, `${name}.webp`)));

await fs.writeFile(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, '\t') + '\n');
const kb = sizes.map((b) => b / 1024);
console.log(`${Object.keys(manifest).length} site photos and ${Object.keys(sources).length} picker textures; largest ${Math.max(...kb).toFixed(0)} KB, ${kb.filter((k) => k > 200).length} over 200 KB, total ${(kb.reduce((a, b) => a + b, 0) / 1024).toFixed(1)} MB`);
