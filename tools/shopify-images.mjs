// Makes every Hearthwell Supply product, collection and home image from the real Pixabay photos
// in assets/photos/originals/ (download them with `npm run photos:fetch -- download`; credits in
// assets/credits.md). Saves JPEGs in shopify/seed/images/ (not committed).
//
//  - Floors and tile: a close-up of the material photo, tinted to each colour, plus a room
//    photo with a chip of that colour for the "room" view.
//  - Hardware, faucets and vanities: the product photo with a light tint and a finish disc.
//  - Collections and the home page: room photos, or a grid of material close-ups.
//
//   node tools/shopify-images.mjs            (about 190 files, 1200 x 1200)
import sharp from 'sharp';
import { existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { products, collections } from '../shopify/seed/catalog.mjs';

export const IMAGE_DIR = fileURLToPath(new URL('../shopify/seed/images/', import.meta.url));
const PHOTOS = fileURLToPath(new URL('../assets/photos/originals/', import.meta.url));
const S = 1200;

export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
export const variantsOf = (p) => p.colours || p.finishes;
export const imageName = (p, value, view = 'close') => `${p.handle}--${slug(value)}${view === 'room' ? '--room' : ''}.jpg`;
export const hasRoomView = (p) => p.type === 'Flooring' || p.type === 'Tile';

/* Which photo each product starts from, and how it is turned so similar products differ. */
const SOURCE = {
	'hollis-engineered-oak-plank': ['mat-wood-1'],
	'larkfield-wide-plank-oak': ['mat-wood-3'],
	'brookmere-luxury-vinyl-plank': ['mat-wood-3', { flop: true }],
	'tidewell-waterproof-vinyl-plank': ['mat-wood-1', { flop: true }],
	'copse-laminate-plank': ['flooring-1'],
	'ellery-herringbone-oak': ['mat-wood-2'],
	'marrow-cork-floating-floor': ['texture-concrete'],
	'hearthside-hickory-plank': ['mat-wood-3', { rotate: 90 }],
	'wyncote-bamboo-plank': ['mat-wood-1', { rotate: 90 }],
	'penrose-click-vinyl-tile': ['mat-tile-3', { flop: true }],
	'arden-gloss-subway-tile': ['mat-tile-5'],
	'holloway-zellige-look-tile': ['mat-tile-1'],
	'penn-hex-mosaic': ['mat-tile-2'],
	'greystone-porcelain-24': ['mat-tile-3'],
	'fenwick-terracotta-square': ['mat-tile-4'],
	'morrow-marble-look-porcelain': ['countertops'],
	'linden-stack-tile': ['mat-tile-5', { rotate: 90 }],
	'bellmore-fish-scale-tile': ['mat-tile-1', { flop: true, rotate: 90 }],
};
const ROOMS = { Flooring: ['flooring-2', 'living-1', 'living-4', 'living-5', 'living-6'], Tile: ['tile-2', 'bathroom-4', 'bathroom-1', 'kitchen-4'] };
const objectPhoto = (p) => {
	if (p.type === 'Cabinet hardware') return /knob/.test(p.handle) ? 'mat-hardware-2' : 'mat-hardware-1';
	if (p.type === 'Faucets') return /shower/.test(p.handle) ? 'shower' : /kitchen/.test(p.handle) ? 'mat-faucet-1' : 'mat-faucet-2';
	return 'mat-vanity';
};

const photo = (name) => {
	const file = `${PHOTOS}${name}.jpg`;
	if (!existsSync(file)) throw new Error(`Missing ${file}. Run: npm run photos:fetch -- download`);
	return file;
};
const rgb = (hex) => ({ r: parseInt(hex.slice(1, 3), 16), g: parseInt(hex.slice(3, 5), 16), b: parseInt(hex.slice(5, 7), 16) });

async function square(name, { flop = false, rotate = 0, size = S } = {}) {
	let img = sharp(photo(name)).rotate(rotate);
	if (flop) img = img.flop();
	return img.resize(size, size, { fit: 'cover', position: 'attention' }).toBuffer();
}

/* The material's grain in grey, multiplied by the swatch colour (keeps texture, changes colour). */
async function tinted(buffer, hex, size = S) {
	const grain = await sharp(buffer).greyscale().linear(0.45, 140).toBuffer();
	return sharp({ create: { width: size, height: size, channels: 3, background: rgb(hex) } })
		.composite([{ input: grain, blend: 'multiply' }])
		.jpeg()
		.toBuffer();
}

const disc = (hex, d = 150) => Buffer.from(
	`<svg xmlns="http://www.w3.org/2000/svg" width="${d + 24}" height="${d + 24}"><circle cx="${(d + 24) / 2}" cy="${(d + 24) / 2}" r="${d / 2 + 8}" fill="#fff"/><circle cx="${(d + 24) / 2}" cy="${(d + 24) / 2}" r="${d / 2}" fill="${hex}"/></svg>`
);
const rounded = (w, h, r) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}" fill="#fff"/></svg>`);

async function closeUp(p, hex) {
	const [name, opts] = SOURCE[p.handle];
	return tinted(await square(name, opts), hex);
}

async function roomView(p, hex, index) {
	const rooms = ROOMS[p.type];
	const room = await square(rooms[index % rooms.length]);
	const chipSize = 380;
	const [name, opts] = SOURCE[p.handle];
	const chip = await sharp(await tinted(await square(name, { ...opts, size: chipSize }), hex, chipSize))
		.composite([{ input: rounded(chipSize, chipSize, 36), blend: 'dest-in' }])
		.png()
		.toBuffer();
	const frame = await sharp(rounded(chipSize + 24, chipSize + 24, 46)).png().toBuffer();
	return sharp(room).composite([
		{ input: frame, left: 44, top: S - chipSize - 68 },
		{ input: chip, left: 56, top: S - chipSize - 56 },
	]).jpeg().toBuffer();
}

async function objectImage(p, hex) {
	const base = await square(objectPhoto(p));
	const wash = await sharp(await tinted(base, hex)).ensureAlpha(0.35).png().toBuffer();
	return sharp(base).composite([{ input: wash, blend: 'over' }, { input: disc(hex), left: S - 210, top: S - 210 }]).jpeg().toBuffer();
}

/* A 2 x 2 grid of material close-ups, for collections without one room photo. */
async function grid(names, w = 1600, h = 1000) {
	const cw = w / 2;
	const ch = h / 2;
	const tiles = await Promise.all(names.map((n) => sharp(photo(n)).resize(cw, ch, { fit: 'cover', position: 'attention' }).toBuffer()));
	return sharp({ create: { width: w, height: h, channels: 3, background: '#0e0e0e' } })
		.composite(tiles.map((input, i) => ({ input, left: (i % 2) * cw, top: Math.floor(i / 2) * ch })))
		.jpeg()
		.toBuffer();
}
const wide = (name, w = 1600, h = 1000) => sharp(photo(name)).resize(w, h, { fit: 'cover', position: 'attention' }).jpeg().toBuffer();

const save = (buffer, name) => sharp(buffer).jpeg({ quality: 80, mozjpeg: true }).toFile(IMAGE_DIR + name);

export async function drawAll() {
	mkdirSync(IMAGE_DIR, { recursive: true });
	const jobs = [];
	for (const p of products) {
		variantsOf(p).forEach(([name, hex], i) => {
			if (hasRoomView(p)) {
				jobs.push([() => closeUp(p, hex), imageName(p, name)]);
				jobs.push([() => roomView(p, hex, i), imageName(p, name, 'room')]);
			} else {
				jobs.push([() => objectImage(p, hex), imageName(p, name)]);
			}
		});
	}
	// Collection and home images: room photos, or a grid of materials. New file names each
	// redesign, so Shopify takes them as new uploads.
	const extraJobs = {
		kitchen: () => wide('kitchen-2'),
		bathroom: () => wide('bathroom-4'),
		'powder-room': () => wide('bathroom-3'),
		'living-spaces': () => wide('living-1'),
		flooring: () => wide('flooring-2'),
		tile: () => wide('tile-2'),
		'cabinet-hardware': () => wide('mat-hardware-1'),
		faucets: () => wide('mat-faucet-1'),
		vanities: () => wide('mat-vanity'),
		'free-samples': () => grid(['mat-wood-1', 'mat-tile-1', 'mat-stone', 'mat-tile-4']),
		'best-sellers': () => grid(['mat-faucet-1', 'mat-tile-5', 'mat-hardware-1', 'mat-wood-3']),
		'home-hero': () => wide('kitchen-4', 1800, 1100),
		'home-kits': () => wide('bathroom-3', 1400, 1400),
	};
	const extra = {};
	for (const [key, make] of Object.entries(extraJobs)) {
		extra[key] = `photo-${key}.jpg`;
		jobs.push([make, extra[key]]);
	}
	for (let i = 0; i < jobs.length; i += 8) {
		await Promise.all(jobs.slice(i, i + 8).map(async ([make, name]) => save(await make(), name)));
	}
	return { count: jobs.length, extra, collections: collections.map((c) => c.handle) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
	const { count } = await drawAll();
	console.log(`Made ${count} images in shopify/seed/images/`);
}
