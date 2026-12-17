// npm run playground:zips: packs the theme, the plugin and the demo images into
// playground/zips/ for playground/blueprint-web.json, the browser demo link.
// The zips are committed so Playground can fetch them from raw.githubusercontent.com,
// which allows cross-origin downloads. Run it (after npm run build) whenever the
// theme, plugin or images change, then commit the zips.
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'playground/zips');
mkdirSync(out, { recursive: true });

const packs = [
	['hearthwell-theme.zip', 'wordpress/wp-content/themes', 'hearthwell'],
	['hearthwell-core.zip', 'wordpress/wp-content/plugins', 'hearthwell-core'],
	['hearthwell-images.zip', 'assets', 'images'],
];
for (const [name, cwd, folder] of packs) {
	const file = join(out, name);
	rmSync(file, { force: true });
	// Only files git tracks, so nothing local or ignored ends up in the zip.
	const files = execFileSync('git', ['ls-files', folder], { cwd: join(root, cwd), encoding: 'utf8' }).trim().split('\n');
	execFileSync('zip', ['-X', '-q', file, '-@'], { cwd: join(root, cwd), input: files.join('\n') });
	console.log(`${name.padEnd(22)} ${files.length} files, ${(statSync(file).size / 1024).toFixed(0)} KB`);
}
