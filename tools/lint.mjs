// PHP-free checks that run anywhere Node runs:
// 1. every JSON file in the repo parses,
// 2. theme JS parses (esbuild),
// 3. every PHP file starts with <?php and has an ABSPATH guard or is a template,
// 4. no external font or analytics calls in theme source.
// PHP syntax itself is checked by `php -l` when PHP is installed (LocalWP ships one).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { execSync } from 'node:child_process';
import * as esbuild from 'esbuild';

const roots = ['wordpress', 'shopify', 'playground', 'docs', 'assets'];
const skip = new Set(['node_modules', 'dist', '.git', 'vendor']);
const files = [];
const walk = (dir) => {
	let entries;
	try {
		entries = readdirSync(dir);
	} catch {
		return;
	}
	for (const name of entries) {
		if (skip.has(name)) continue;
		const path = join(dir, name);
		statSync(path).isDirectory() ? walk(path) : files.push(path);
	}
};
roots.forEach(walk);

const problems = [];

for (const file of files.filter((f) => extname(f) === '.json')) {
	try {
		JSON.parse(readFileSync(file, 'utf8'));
	} catch (error) {
		problems.push(`${file}: invalid JSON (${error.message})`);
	}
}

const isThemeJs = (f) => f.includes('/src/') || f.startsWith(join('shopify', 'theme', 'assets'));
for (const file of files.filter((f) => extname(f) === '.js' && isThemeJs(f))) {
	try {
		await esbuild.transform(readFileSync(file, 'utf8'), { loader: 'js', format: 'esm' });
	} catch (error) {
		problems.push(`${file}: ${error.message.split('\n')[0]}`);
	}
}

const phpFiles = files.filter((f) => extname(f) === '.php');
for (const file of phpFiles) {
	const source = readFileSync(file, 'utf8');
	if (!source.startsWith('<?php')) problems.push(`${file}: must start with <?php`);
	if (!source.includes("defined( 'ABSPATH' )")) problems.push(`${file}: missing ABSPATH guard`);
}

const banned = /fonts\.googleapis|fonts\.gstatic|googletagmanager|google-analytics|connect\.facebook/;
for (const file of files.filter((f) => /\.(php|css|js|json)$/.test(f))) {
	if (banned.test(readFileSync(file, 'utf8'))) problems.push(`${file}: external font or tracking call`);
}

let phpLinted = 'skipped (php not installed)';
try {
	execSync('php -v', { stdio: 'ignore' });
	for (const file of phpFiles) {
		try {
			execSync(`php -l "${file}"`, { stdio: 'pipe' });
		} catch (error) {
			problems.push(`${file}: ${error.stdout.toString().trim()}`);
		}
	}
	phpLinted = `${phpFiles.length} files`;
} catch {
	// PHP is optional for this script.
}

console.log(`Checked ${files.length} files. php -l: ${phpLinted}.`);
if (problems.length) {
	console.error(problems.join('\n'));
	process.exit(1);
}
console.log('Lint passed.');
