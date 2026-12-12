// Draws the demo's room illustrations as SVG and saves them as WebP in assets/images/.
// Every image is original work made by this script (see assets/credits.md), so no photo
// licences are involved. Swap in licensed photos later by replacing files with the same names.
//
//   node tools/illustrations.mjs
import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';

const OUT = new URL('../assets/images/', import.meta.url);
mkdirSync(OUT, { recursive: true });

const W = 1600;
const H = 1000;

// Small seeded PRNG so images are identical on every run.
function rng(seed) {
	let s = seed >>> 0;
	return () => {
		s = (s * 1664525 + 1013904223) >>> 0;
		return s / 4294967296;
	};
}

function shade(hex, amount) {
	const n = parseInt(hex.slice(1), 16);
	const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) =>
		Math.max(0, Math.min(255, Math.round(amount < 0 ? v * (1 + amount) : v + (255 - v) * amount)))
	);
	return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

const rect = (x, y, w, h, fill, extra = '') =>
	`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;

/** Plank floor in one-point perspective, from y0 to the bottom edge. */
function planks(y0, base, rand, { width = 120, joints = true } = {}) {
	const vpX = W / 2;
	const vpY = y0 - 900;
	const k = (y0 - vpY) / (H - vpY);
	let out = rect(0, y0, W, H - y0, base);
	for (let i = -16; i < 16; i++) {
		const xb0 = vpX + i * width;
		const xb1 = xb0 + width;
		const xt0 = vpX + (xb0 - vpX) * k;
		const xt1 = vpX + (xb1 - vpX) * k;
		const tone = shade(base, (rand() - 0.5) * 0.16);
		out += `<polygon points="${xt0},${y0} ${xt1},${y0} ${xb1},${H} ${xb0},${H}" fill="${tone}" stroke="${shade(base, -0.18)}" stroke-width="1.5"/>`;
		if (joints) {
			for (let j = 0; j < 2; j++) {
				const t = 0.15 + rand() * 0.8;
				const y = y0 + (H - y0) * t;
				const kk = (y - vpY) / (H - vpY);
				const xa = vpX + (xb0 - vpX) * kk;
				const xc = vpX + (xb1 - vpX) * kk;
				out += `<line x1="${xa}" y1="${y}" x2="${xc}" y2="${y}" stroke="${shade(base, -0.2)}" stroke-width="1.5"/>`;
			}
		}
	}
	// Soft light falloff toward the front.
	out += `<rect x="0" y="${y0}" width="${W}" height="${H - y0}" fill="url(#floorShade)"/>`;
	return out;
}

/** Square tile grid floor (perspective rows). */
function tiles(y0, base, grout, size = 120) {
	const vpX = W / 2;
	const vpY = y0 - 900;
	const k = (y0 - vpY) / (H - vpY);
	let out = rect(0, y0, W, H - y0, base);
	for (let i = -16; i <= 16; i++) {
		const xb = vpX + i * size;
		const xt = vpX + (xb - vpX) * k;
		out += `<line x1="${xt}" y1="${y0}" x2="${xb}" y2="${H}" stroke="${grout}" stroke-width="2"/>`;
	}
	let y = y0;
	let step = 14;
	while (y < H) {
		out += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${grout}" stroke-width="2"/>`;
		y += step;
		step *= 1.32;
	}
	out += `<rect x="0" y="${y0}" width="${W}" height="${H - y0}" fill="url(#floorShade)"/>`;
	return out;
}

function carpet(y0, base, rand) {
	let out = rect(0, y0, W, H - y0, base);
	for (let i = 0; i < 1400; i++) {
		out += `<circle cx="${rand() * W}" cy="${y0 + rand() * (H - y0)}" r="${1 + rand() * 2}" fill="${shade(base, (rand() - 0.5) * 0.25)}" opacity=".6"/>`;
	}
	out += `<rect x="0" y="${y0}" width="${W}" height="${H - y0}" fill="url(#floorShade)"/>`;
	return out;
}

/** A run of cabinet doors between x0 and x1. */
function doors(x0, y0, x1, y1, color, { handle = '#2b2b2b', style = 'shaker', count, drawers = false } = {}) {
	const n = count ?? Math.max(1, Math.round((x1 - x0) / 170));
	const w = (x1 - x0) / n;
	let out = rect(x0, y0, x1 - x0, y1 - y0, shade(color, -0.12));
	for (let i = 0; i < n; i++) {
		const x = x0 + i * w + 4;
		const dw = w - 8;
		const parts = drawers ? [[y0 + 4, 70], [y0 + 82, y1 - y0 - 86]] : [[y0 + 4, y1 - y0 - 8]];
		for (const [py, ph] of parts) {
			out += rect(x, py, dw, ph, color, 'rx="3"');
			if (style === 'shaker') {
				out += rect(x + 14, py + 14, dw - 28, ph - 28, shade(color, -0.06), 'rx="2"');
				out += rect(x + 18, py + 18, dw - 36, ph - 36, color, 'rx="2"');
			} else if (style === 'raised') {
				out += `<rect x="${x + 16}" y="${py + 16}" width="${dw - 32}" height="${ph - 32}" rx="16" fill="${shade(color, 0.08)}" stroke="${shade(color, -0.2)}" stroke-width="3"/>`;
			}
			const hx = i % 2 === 0 ? x + dw - 22 : x + 12;
			out += ph < 90
				? rect(x + dw / 2 - 30, py + ph / 2 - 3, 60, 6, handle, 'rx="3"')
				: rect(hx, py + 20, 8, 46, handle, 'rx="4"');
		}
	}
	return out;
}

function defs(wallLight) {
	return `<defs>
		<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe3ea"/><stop offset="1" stop-color="#f4efe4"/></linearGradient>
		<linearGradient id="floorShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".06"/></linearGradient>
		<radialGradient id="light" cx=".5" cy=".25" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
		<linearGradient id="wallFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(wallLight, -0.08)}"/><stop offset="1" stop-color="${wallLight}"/></linearGradient>
		<pattern id="subway" width="60" height="30" patternUnits="userSpaceOnUse"><rect width="60" height="30" fill="#f3f1ec"/><path d="M0 0H60M0 15H60M30 0V15M0 15V30M60 15V30" stroke="#d8d3c8" stroke-width="2"/></pattern>
		<pattern id="zellige" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="#6f8f88"/><rect x="2" y="2" width="46" height="46" fill="#7d9b93"/></pattern>
		<pattern id="pinkTile" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="#e6c3bd"/><path d="M0 0H50M0 0V50" stroke="#cfa8a1" stroke-width="3"/></pattern>
		<pattern id="beigeTile" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="#ddd2bb"/><path d="M0 0H50M0 0V50" stroke="#c6b99e" stroke-width="3"/></pattern>
		<pattern id="marble" width="400" height="60" patternUnits="userSpaceOnUse"><rect width="400" height="60" fill="#f2efe9"/><path d="M0 40C80 10 140 55 220 25S360 5 400 30" stroke="#d9d4cb" stroke-width="3" fill="none"/></pattern>
	</defs>`;
}

/** Kitchen drawn as separate layers so the finish picker can swap cabinets, counter and floor. */
function kitchenParts(o, rand) {
	const wall = o.wall;
	let base = rect(0, 0, W, H, 'url(#wallFade)');
	base += rect(640, 110, 320, 250, o.trim ?? '#ffffff', 'rx="4"') + rect(656, 126, 288, 218, 'url(#sky)');
	base += `<path d="M800 126V344M656 235H944" stroke="${o.trim ?? '#ffffff'}" stroke-width="10"/>`;
	base += rect(120, 360, 1360, 200, o.backsplash ?? wall);
	base += doors(120, 90, 600, 360, o.upper ?? o.cabinet, { handle: o.handle, style: o.door, count: 3 });
	base += doors(1000, 90, 1480, 360, o.upper ?? o.cabinet, { handle: o.handle, style: o.door, count: 3 });
	if (o.pendants) {
		for (const x of [720, 880]) {
			base += `<line x1="${x}" y1="0" x2="${x}" y2="70" stroke="#2b2b2b" stroke-width="3"/><path d="M${x - 38} 108 Q${x} 52 ${x + 38} 108Z" fill="${o.pendants}"/><ellipse cx="${x}" cy="110" rx="22" ry="6" fill="#fff6d8"/>`;
		}
	} else {
		base += rect(700, 20, 200, 26, '#e9e6dc', 'rx="4"');
	}
	const counter = rect(100, 548, 1400, 32, o.counter, 'rx="3"') + rect(100, 576, 1400, 6, shade(o.counter, -0.25));
	const cabinets = doors(120, 582, 1480, 820, o.cabinet, { handle: o.handle, style: o.door, drawers: true, count: 8 }) + rect(120, 820, 1360, 26, shade(o.cabinet, -0.45));
	let details = rect(720, 540, 160, 10, o.sink ?? shade(o.counter, -0.2), 'rx="3"');
	details += `<path d="M800 548V470Q800 448 826 448H842" fill="none" stroke="${o.faucet ?? o.handle}" stroke-width="9" stroke-linecap="round"/>`;
	details += `<rect x="1230" y="478" width="56" height="72" rx="10" fill="${o.accent}"/><path d="M1258 478c-20-40-6-70 0-76 8 10 22 40 0 76Z" fill="#5f7d5a"/><path d="M1258 478c18-34 40-46 52-44-6 18-24 40-52 44Z" fill="#6f8f69"/>`;
	details += `<ellipse cx="340" cy="538" rx="80" ry="14" fill="${shade(o.accent, 0.3)}"/><circle cx="315" cy="520" r="18" fill="#e3a14a"/><circle cx="350" cy="516" r="20" fill="#d9774b"/><circle cx="380" cy="524" r="15" fill="#e8c35a"/>`;
	const floor = o.floorType === 'tile' ? tiles(846, o.floor, shade(o.floor, -0.15)) : o.floorType === 'checker' ? checker(846) : planks(846, o.floor, rand);
	return { base, cabinets, counter, details, floor, light: rect(0, 0, W, H, 'url(#light)') };
}

function kitchen(o, rand) {
	const p = kitchenParts(o, rand);
	return defs(o.wall) + p.base + p.counter + p.cabinets + p.details + p.floor + p.light;
}

function checker(y0) {
	let out = rect(0, y0, W, H - y0, '#e8e2cf');
	const vpX = W / 2;
	const vpY = y0 - 900;
	let y = y0;
	let step = 16;
	let row = 0;
	while (y < H) {
		const k0 = (y - vpY) / (H - vpY);
		const k1 = (Math.min(H, y + step) - vpY) / (H - vpY);
		for (let i = -14; i < 14; i++) {
			if ((i + row) % 2 === 0) continue;
			const xb0 = vpX + i * 110;
			const xb1 = xb0 + 110;
			out += `<polygon points="${vpX + (xb0 - vpX) * k0},${y} ${vpX + (xb1 - vpX) * k0},${y} ${vpX + (xb1 - vpX) * k1},${y + step} ${vpX + (xb0 - vpX) * k1},${y + step}" fill="#b9ad8c"/>`;
		}
		y += step;
		step *= 1.32;
		row++;
	}
	return out + `<rect x="0" y="${y0}" width="${W}" height="${H - y0}" fill="url(#floorShade)"/>`;
}

function bathroom(o, rand) {
	let s = defs(o.wall) + rect(0, 0, W, H, 'url(#wallFade)');
	// Tiled wainscot or full tile behind the tub
	s += rect(0, 520, W, 300, o.wainscot ?? o.wall);
	s += rect(880, 140, 720, 680, o.tubTile ?? o.wainscot ?? o.wall);
	// Mirror and sconces
	if (o.modern) {
		s += `<rect x="250" y="150" width="380" height="300" rx="150" fill="#dfe7e8" stroke="${o.metal}" stroke-width="8"/>`;
		s += `<rect x="260" y="160" width="140" height="280" rx="70" fill="#fff" opacity=".25"/>`;
		for (const x of [205, 675]) s += rect(x - 6, 230, 12, 90, o.metal, 'rx="6"') + `<circle cx="${x}" cy="225" r="20" fill="#fff6d8"/>`;
	} else {
		s += rect(290, 190, 300, 230, '#cfa86a') + rect(304, 204, 272, 202, '#dfe5e4');
		s += rect(250, 120, 380, 40, '#e9e6dc', 'rx="8"');
		for (let i = 0; i < 4; i++) s += `<circle cx="${290 + i * 100}" cy="140" r="14" fill="#fff9e3"/>`;
	}
	// Vanity
	s += rect(180, 560, 520, 26, o.top, 'rx="3"');
	s += `<ellipse cx="440" cy="560" rx="90" ry="12" fill="${shade(o.top, -0.15)}"/>`;
	s += `<path d="M440 560V505Q440 490 456 490H470" fill="none" stroke="${o.metal}" stroke-width="8" stroke-linecap="round"/>`;
	s += doors(190, 586, 690, o.floating ? 780 : 830, o.vanity, { handle: o.metal, style: o.door, count: 2, drawers: o.modern });
	// Bathtub
	if (o.freestanding) {
		s += `<path d="M960 640Q960 820 1110 830H1390Q1520 820 1520 640Z" fill="#fbfaf7" stroke="#d9d6cf" stroke-width="4"/>`;
		s += `<path d="M1460 640V540Q1460 515 1435 515H1415" fill="none" stroke="${o.metal}" stroke-width="9" stroke-linecap="round"/>`;
	} else {
		s += rect(900, 620, 700, 210, '#f1eee6') + rect(900, 610, 700, 22, '#e7e2d6', 'rx="6"');
		s += rect(1490, 520, 14, 90, o.metal, 'rx="6"');
	}
	// Towel and plant
	s += rect(760, 380, 90, 170, o.accent, 'rx="8"') + rect(745, 372, 120, 12, o.metal, 'rx="6"');
	s += `<rect x="570" y="520" width="48" height="40" rx="8" fill="#e9e4da"/><path d="M594 520c-14-30-4-52 0-56 6 8 16 30 0 56Z" fill="#5f7d5a"/>`;
	// Floor
	s += o.floorType === 'planks' ? planks(830, o.floor, rand, { width: 100 }) : tiles(830, o.floor, shade(o.floor, -0.14), o.tileSize ?? 120);
	s += rect(0, 0, W, H, 'url(#light)');
	return s;
}

function living(o, rand) {
	let s = defs(o.wall) + rect(0, 0, W, H, 'url(#wallFade)');
	// Windows
	for (const x of [180, 1180]) {
		s += rect(x, 120, 240, 360, '#ffffff', 'rx="4"') + rect(x + 14, 134, 212, 332, 'url(#sky)');
		s += `<path d="M${x + 120} 134V466M${x + 14} 300H${x + 226}" stroke="#fff" stroke-width="8"/>`;
	}
	// Art
	s += rect(640, 150, 320, 200, '#fbf8f2', 'rx="2"') + rect(656, 166, 288, 168, o.art);
	s += `<circle cx="760" cy="230" r="40" fill="${shade(o.art, 0.35)}"/><path d="M656 334 760 250 840 300 944 220V334Z" fill="${shade(o.art, -0.25)}"/>`;
	// Baseboard
	s += rect(0, 630, W, 24, '#fbfaf6');
	// Floor
	if (o.floorType === 'carpet') s += carpet(654, o.floor, rand);
	else if (o.floorType === 'tile') s += tiles(654, o.floor, shade(o.floor, -0.14), 140);
	else s += planks(654, o.floor, rand, { width: o.plankWidth ?? 120 });
	// Rug
	if (o.rug) s += `<path d="M360 780H1240L1330 950H270Z" fill="${o.rug}" opacity=".9"/><path d="M400 800H1200L1270 930H330Z" fill="none" stroke="${shade(o.rug, 0.35)}" stroke-width="4"/>`;
	// Sofa
	s += rect(470, 470, 660, 150, o.sofa, 'rx="28"');
	s += rect(430, 540, 740, 150, shade(o.sofa, -0.08), 'rx="30"');
	s += rect(520, 560, 270, 70, shade(o.sofa, 0.08), 'rx="18"') + rect(810, 560, 270, 70, shade(o.sofa, 0.08), 'rx="18"');
	s += rect(470, 690, 18, 40, '#3a3128') + rect(1112, 690, 18, 40, '#3a3128');
	s += rect(560, 500, 110, 80, o.accent, 'rx="14" transform="rotate(-8 615 540)"');
	// Side table and lamp
	s += rect(1240, 600, 120, 16, '#6b4f36', 'rx="4"') + rect(1290, 616, 20, 110, '#6b4f36');
	s += `<path d="M1270 520H1330L1350 590H1250Z" fill="#f3ead8"/>` + rect(1296, 590, 8, 12, '#2b2b2b');
	s += rect(0, 0, W, H, 'url(#light)');
	return s;
}

const scenes = { kitchen, bathroom, living };

async function save(name, scene, opts, seed, { width = W, before = false } = {}) {
	const rand = rng(seed);
	let body = scenes[scene](opts, rand);
	if (before) {
		// Before photos look flat and a little dim.
		body += rect(0, 0, W, H, '#5b4a2e', 'opacity=".10"');
	}
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`;
	const file = new URL(`${name}.webp`, OUT);
	let img = sharp(Buffer.from(svg));
	if (before) img = img.modulate({ saturation: 0.75, brightness: 0.97 });
	if (width !== W) img = img.resize({ width });
	const buf = await img.webp({ quality: 80 }).toBuffer();
	writeFileSync(file, buf);
	return { name: `${name}.webp`, bytes: buf.length };
}

// ---------- Palettes ----------

const BEFORE = {
	kitchen: [
		{ wall: '#efe2b8', cabinet: '#b07a3e', counter: '#d8c9a3', handle: '#c9b27a', door: 'raised', accent: '#9aa6a0', floorType: 'checker' },
		{ wall: '#e4dccb', cabinet: '#f2eee2', counter: '#9b8f78', handle: '#b8a374', door: 'raised', accent: '#b48a6a', floor: '#c9b48f', floorType: 'tile' },
	],
	bathroom: [
		{ wall: '#eadfcf', wainscot: 'url(#pinkTile)', tubTile: 'url(#pinkTile)', top: '#e8dcc0', vanity: '#b07a3e', metal: '#c9b27a', door: 'raised', accent: '#9bb0b5', floor: '#d6c7aa' },
		{ wall: '#e9e5d6', wainscot: 'url(#beigeTile)', tubTile: 'url(#beigeTile)', top: '#e2d8c2', vanity: '#efeadc', metal: '#c0c0c0', door: 'raised', accent: '#c48e8a', floor: '#cdbf9f' },
	],
	living: [
		{ wall: '#eadfc6', floorType: 'carpet', floor: '#c7b796', sofa: '#8c7a63', accent: '#a46e5a', art: '#8e9c7c' },
		{ wall: '#e7e0cf', floorType: 'carpet', floor: '#b7ab93', sofa: '#7f8475', accent: '#b88b5e', art: '#a28a6a' },
	],
};

export const projects = [
	{ slug: 'larkfield-modern-kitchen', scene: 'kitchen', before: 0, after: { wall: '#f4f1ea', cabinet: '#1f3d36', upper: '#f6f3ec', counter: '#f0ede6', backsplash: 'url(#subway)', handle: '#b88a4a', door: 'shaker', accent: '#c4693d', pendants: '#22262a', floor: '#c9a27a' } },
	{ slug: 'wren-hollow-farmhouse-kitchen', scene: 'kitchen', before: 1, after: { wall: '#f2ede3', cabinet: '#f5f2ea', counter: '#3b3d3f', backsplash: 'url(#subway)', handle: '#22262a', door: 'shaker', accent: '#7d9b93', pendants: '#22262a', floor: '#a97e57' } },
	{ slug: 'calder-springs-galley-kitchen', scene: 'kitchen', before: 0, after: { wall: '#eef0ea', cabinet: '#7d9b93', upper: '#eef0ea', counter: '#f2efe9', backsplash: 'url(#zellige)', handle: '#b88a4a', door: 'shaker', accent: '#e8dcc8', pendants: '#b88a4a', floor: '#d6b58e' } },
	{ slug: 'merrow-park-classic-kitchen', scene: 'kitchen', before: 1, after: { wall: '#f3efe7', cabinet: '#2c3e55', upper: '#f3efe7', counter: '#f2efe9', backsplash: 'url(#marble)', handle: '#c9a66b', door: 'shaker', accent: '#c4693d', pendants: '#c9a66b', floor: '#8c6446' } },
	{ slug: 'larkfield-scandi-kitchen', scene: 'kitchen', before: 0, after: { wall: '#f6f4ef', cabinet: '#d9c4a5', upper: '#f6f4ef', counter: '#f7f6f2', backsplash: '#f6f4ef', handle: '#22262a', door: 'flat', accent: '#7d9b93', pendants: '#f6f4ef', floor: '#e2c9a6' } },
	{ slug: 'wren-hollow-spa-bathroom', scene: 'bathroom', before: 0, after: { wall: '#eef0ec', wainscot: 'url(#subway)', tubTile: 'url(#zellige)', top: '#f2efe9', vanity: '#1f3d36', metal: '#b88a4a', door: 'shaker', accent: '#e8dcc8', floor: '#d8d3c8', modern: true, freestanding: true, floating: true, tileSize: 90 } },
	{ slug: 'calder-springs-family-bathroom', scene: 'bathroom', before: 1, after: { wall: '#f3efe7', wainscot: 'url(#subway)', tubTile: 'url(#subway)', top: '#f2efe9', vanity: '#7d9b93', metal: '#22262a', door: 'shaker', accent: '#c4693d', floor: '#3b3d3f', modern: true, tileSize: 110 } },
	{ slug: 'merrow-park-guest-bathroom', scene: 'bathroom', before: 0, after: { wall: '#f4ece4', wainscot: 'url(#marble)', tubTile: 'url(#marble)', top: '#f2efe9', vanity: '#a97e57', metal: '#c9a66b', door: 'flat', accent: '#7d9b93', floor: '#c9a27a', modern: true, freestanding: true, floating: true, floorType: 'planks' } },
	{ slug: 'larkfield-primary-bathroom', scene: 'bathroom', before: 1, after: { wall: '#eef0ea', wainscot: 'url(#zellige)', tubTile: 'url(#subway)', top: '#f7f6f2', vanity: '#f5f2ea', metal: '#22262a', door: 'shaker', accent: '#c4693d', floor: '#e8e4dc', modern: true, tileSize: 80 } },
	{ slug: 'wren-hollow-oak-floors', scene: 'living', before: 0, after: { wall: '#f4f1ea', floor: '#c9a27a', sofa: '#e8dcc8', accent: '#1f3d36', art: '#7d9b93', rug: '#f2ede3', plankWidth: 140 } },
	{ slug: 'calder-springs-walnut-floors', scene: 'living', before: 1, after: { wall: '#f3efe7', floor: '#7a5537', sofa: '#1f3d36', accent: '#c4693d', art: '#e8dcc8', rug: '#e8dcc8', plankWidth: 120 } },
	{ slug: 'merrow-park-lvp-basement', scene: 'living', before: 0, after: { wall: '#eef0ec', floor: '#b8ab98', sofa: '#7d9b93', accent: '#f2c9ae', art: '#c4693d', rug: '#f6f4ef', plankWidth: 160 } },
];

const results = [];
for (const [i, p] of projects.entries()) {
	results.push(await save(`project-${p.slug}-before`, p.scene, BEFORE[p.scene][p.before], 100 + i, { before: true }));
	results.push(await save(`project-${p.slug}-after`, p.scene, p.after, 200 + i));
}

// Home hero and service page heroes reuse the strongest "after" scenes.
results.push(await save('hero-kitchen', 'kitchen', projects[0].after, 300));
results.push(await save('service-kitchen', 'kitchen', projects[3].after, 301));
results.push(await save('service-bathroom', 'bathroom', projects[5].after, 302));
results.push(await save('service-flooring', 'living', projects[9].after, 303));

// ---------- Finish picker layers (transparent WebP, stacked in the browser) ----------

const PICKER_OUT = new URL('../wordpress/wp-content/plugins/hearthwell-core/assets/finish-picker/', import.meta.url);
mkdirSync(PICKER_OUT, { recursive: true });
const pickerBase = { wall: '#f4f1ea', upper: '#f6f3ec', backsplash: 'url(#subway)', handle: '#b88a4a', door: 'shaker', accent: '#c4693d', pendants: '#22262a', cabinet: '#f6f3ec', counter: '#f0ede6', floor: '#d6b58e', sink: '#c9ccce', faucet: '#b88a4a' };

export const pickerOptions = {
	cabinets: [
		['forest', '#1F3D36', '#b88a4a'],
		['navy', '#2C3E55', '#c9a66b'],
		['sage', '#7D9B93', '#b88a4a'],
		['warm-white', '#F2EEE4', '#22262a'],
	],
	counter: [
		['white-quartz', '#F0EDE6'],
		['charcoal', '#3B3D3F'],
		['butcher-block', '#B9875A'],
	],
	floor: [
		['light-oak', '#D6B58E', 'planks'],
		['walnut', '#7A5537', 'planks'],
		['slate-tile', '#5D6164', 'tile'],
	],
};

async function layer(name, body, transparent = true) {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs(pickerBase.wall)}${body}</svg>`;
	const buf = await sharp(Buffer.from(svg)).resize({ width: 1200 }).webp({ quality: 82, alphaQuality: 90, lossless: false }).toBuffer();
	writeFileSync(new URL(`${name}.webp`, PICKER_OUT), buf);
	results.push({ name: `finish-picker/${name}.webp`, bytes: buf.length });
}

{
	const p = kitchenParts(pickerBase, rng(400));
	await layer('base', p.base, false);
	await layer('details', p.details + p.light);
	for (const [slug, color, handle] of pickerOptions.cabinets) {
		await layer(`cabinets-${slug}`, kitchenParts({ ...pickerBase, cabinet: color, handle }, rng(401)).cabinets);
	}
	for (const [slug, color] of pickerOptions.counter) {
		await layer(`counter-${slug}`, kitchenParts({ ...pickerBase, counter: color }, rng(402)).counter);
	}
	for (const [slug, color, type] of pickerOptions.floor) {
		await layer(`floor-${slug}`, kitchenParts({ ...pickerBase, floor: color, floorType: type }, rng(403)).floor);
	}
}

const total = results.reduce((sum, r) => sum + r.bytes, 0);
console.log(`Wrote ${results.length} images to assets/images/ and the plugin's finish-picker/ (${(total / 1024).toFixed(0)} KB total, largest ${(Math.max(...results.map((r) => r.bytes)) / 1024).toFixed(0)} KB)`);
