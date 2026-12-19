// Real photos from the Pixabay API (adapted from the Ember & Oak build).
//   node tools/photos-fetch.mjs candidates [slot=query ...]  search, write contact sheets to look at
//   node tools/photos-fetch.mjs download                     download assets/photos/picks.json, write credits
// The key comes from PIXABAY_API_KEY in the environment or the git-ignored .env, never from the repo.
// Rules: photos only (no illustrations or AI images), no clear faces, no logos or text.
// Originals and contact sheets stay out of git (assets/photos/originals, contact-sheets).
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'assets/photos');
const sheetsDir = path.join(dir, 'contact-sheets');
const thumbsDir = path.join(sheetsDir, 'thumbs');
const originals = path.join(dir, 'originals');
const BLOCKED = /\b(woman|women|girl|boy|child|children|kid|face|portrait|model|lady|couple|family|selfie|bride|groom|logo|brand|text|letters)\b/i;
const NO_PEOPLE = /\b(person|people|man|men|worker|workers|human)\b/i;
const PER_SLOT = 6;

async function loadKey() {
	if (process.env.PIXABAY_API_KEY) return process.env.PIXABAY_API_KEY;
	const env = await fs.readFile(path.join(root, '.env'), 'utf8').catch(() => '');
	const m = env.match(/^PIXABAY_API_KEY=(.+)$/m);
	if (!m) throw new Error('PIXABAY_API_KEY missing (environment or .env)');
	return m[1].trim().replace(/^["']|["']$/g, '');
}

async function getJSON(url) {
	for (let attempt = 0; attempt < 4; attempt++) {
		const res = await fetch(url);
		if (res.status === 429) { await new Promise((r) => setTimeout(r, 6000)); continue; }
		if (!res.ok) throw new Error(`HTTP ${res.status} for ${url.replace(/key=[^&]+/, 'key=***')}`);
		return res.json();
	}
	throw new Error('rate limited');
}

async function download(url, file) {
	const u = new URL(url);
	if (!/(^|\.)pixabay\.com$/.test(u.hostname)) throw new Error(`refusing non-Pixabay host ${u.hostname}`);
	const res = await fetch(url);
	if (!res.ok) throw new Error(`HTTP ${res.status} downloading ${url}`);
	await fs.writeFile(file, Buffer.from(await res.arrayBuffer()));
}

async function search(key, slot, q) {
	const orientation = slot.kind === 'square' ? 'all' : 'horizontal';
	const url = `https://pixabay.com/api/?key=${key}&q=${encodeURIComponent(q)}&image_type=photo&safesearch=true&per_page=80&orientation=${orientation}`;
	const data = await getJSON(url);
	return data.hits
		.filter((h) => !BLOCKED.test(h.tags) && (slot.people || !NO_PEOPLE.test(h.tags)))
		.filter((h) => h.imageWidth >= 1600 && h.imageHeight >= 1000)
		.slice(0, PER_SLOT)
		.map((h) => ({ id: h.id, pageURL: h.pageURL, tags: h.tags, user: h.user, userId: h.user_id, preview: h.webformatURL, large: h.largeImageURL, width: h.imageWidth, height: h.imageHeight }));
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

async function sheets(cands) {
	await fs.mkdir(thumbsDir, { recursive: true });
	const keys = Object.keys(cands);
	const W = 260, H = 175, PAD = 6, LABEL = 26, per = 4;
	for (let s = 0; s * per < keys.length; s++) {
		const group = keys.slice(s * per, s * per + per);
		const comps = [];
		const rowH = H + LABEL + PAD;
		for (const [row, key] of group.entries()) {
			comps.push({ input: Buffer.from(`<svg width="${PER_SLOT * (W + PAD)}" height="${LABEL}"><text x="4" y="19" font-family="Helvetica" font-size="18" fill="#fff">${esc(key)}</text></svg>`), top: row * rowH, left: 0 });
			for (const [i, c] of cands[key].entries()) {
				const file = path.join(thumbsDir, `${key}-${c.id}.jpg`);
				try { await fs.access(file); } catch { await download(c.preview, file); }
				const buf = await sharp(file).resize(W, H, { fit: 'cover' }).jpeg().toBuffer();
				const left = i * (W + PAD), top = row * rowH + LABEL;
				comps.push({ input: buf, top, left });
				comps.push({ input: Buffer.from(`<svg width="34" height="28"><rect width="34" height="28" fill="#000" opacity=".75"/><text x="10" y="21" font-family="Helvetica" font-size="20" fill="#fff">${i + 1}</text></svg>`), top, left });
			}
		}
		await sharp({ create: { width: PER_SLOT * (W + PAD), height: group.length * rowH, channels: 3, background: '#333' } })
			.composite(comps).jpeg({ quality: 80 }).toFile(path.join(sheetsDir, `sheet-${String(s + 1).padStart(2, '0')}.jpg`));
	}
}

async function candidates(overrides) {
	const key = await loadKey();
	const shot = JSON.parse(await fs.readFile(path.join(dir, 'shotlist.json'), 'utf8'));
	const file = path.join(dir, 'candidates.json');
	const existing = JSON.parse(await fs.readFile(file, 'utf8').catch(() => '{}'));
	const only = Object.keys(overrides);
	const out = only.length ? existing : {};
	for (const slot of shot.slots) {
		if (only.length && !only.includes(slot.key)) continue;
		const q = overrides[slot.key] || slot.q;
		out[slot.key] = await search(key, slot, q);
		console.log(`${slot.key.padEnd(20)} "${q}" -> ${out[slot.key].length}`);
	}
	await fs.writeFile(file, JSON.stringify(out, null, 2));
	await sheets(only.length ? Object.fromEntries(only.map((k) => [k, out[k]])) : out);
	console.log('contact sheets in assets/photos/contact-sheets');
}

async function downloadPicks() {
	const picks = JSON.parse(await fs.readFile(path.join(dir, 'picks.json'), 'utf8'));
	const cands = JSON.parse(await fs.readFile(path.join(dir, 'candidates.json'), 'utf8'));
	const shot = JSON.parse(await fs.readFile(path.join(dir, 'shotlist.json'), 'utf8'));
	await fs.mkdir(originals, { recursive: true });
	const today = new Date().toISOString().slice(0, 10);
	const credits = {};
	for (const slot of shot.slots) {
		const n = picks[slot.key];
		const c = cands[slot.key]?.[n - 1];
		if (!c) throw new Error(`no pick for ${slot.key}`);
		const file = path.join(originals, `${slot.key}.jpg`);
		try { await fs.access(file); } catch { await download(c.large, file); }
		credits[slot.key] = { id: c.id, source: c.pageURL, author: c.user, authorURL: `https://pixabay.com/users/${c.user}-${c.userId}/`, downloaded: today };
	}
	await fs.writeFile(path.join(dir, 'credits.json'), JSON.stringify(credits, null, '\t') + '\n');
	console.log(`downloaded ${Object.keys(credits).length} photos`);
}

const [mode, ...args] = process.argv.slice(2);
const overrides = Object.fromEntries(args.map((a) => a.split('=')).filter((p) => p.length === 2));
if (mode === 'candidates') await candidates(overrides);
else if (mode === 'download') await downloadPicks();
else console.log('usage: photos-fetch.mjs candidates|download');
