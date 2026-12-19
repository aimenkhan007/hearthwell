// Writes the photo credits in two places from assets/photos/credits.json (made by
// tools/photos-fetch.mjs download):
//  - wordpress/wp-content/plugins/hearthwell-core/data/photo-credits.json, read by the
//    "Photo credits" block on /photo-credits/
//  - the "Photos" table in assets/credits.md, between the photo-credits markers
import fs from 'node:fs/promises';

const credits = JSON.parse(await fs.readFile('assets/photos/credits.json', 'utf8'));
const { slots } = JSON.parse(await fs.readFile('assets/photos/shotlist.json', 'utf8'));
const alt = Object.fromEntries(slots.map((s) => [s.key, s.alt || s.q]));

const rows = Object.entries(credits).map(([slot, c]) => ({
	slot,
	description: alt[slot] || slot,
	id: c.id,
	source: c.source,
	author: c.author,
	authorURL: c.authorURL,
	downloaded: c.downloaded,
}));

await fs.writeFile('wordpress/wp-content/plugins/hearthwell-core/data/photo-credits.json', JSON.stringify(rows, null, '\t') + '\n');

const table = [
	'| Photo (file) | Photographer | Source | Licence | Downloaded |',
	'| --- | --- | --- | --- | --- |',
	...rows.map((r) => `| ${r.description} (\`${r.slot}\`) | [${r.author}](${r.authorURL}) | [Pixabay #${r.id}](${r.source}) | Pixabay Content License | ${r.downloaded} |`),
].join('\n');

const md = await fs.readFile('assets/credits.md', 'utf8');
const start = '<!-- photo-credits:start -->';
const end = '<!-- photo-credits:end -->';
if (!md.includes(start)) throw new Error('assets/credits.md has no photo-credits markers');
const next = md.slice(0, md.indexOf(start) + start.length) + '\n' + table + '\n' + md.slice(md.indexOf(end));
await fs.writeFile('assets/credits.md', next);
console.log(`${rows.length} photo credits written`);
