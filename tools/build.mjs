// Builds the WordPress theme's CSS and JS with esbuild. `--watch` rebuilds on change.
import * as esbuild from 'esbuild';
import { rmSync } from 'node:fs';

const theme = 'wordpress/wp-content/themes/hearthwell';
const watch = process.argv.includes('--watch');

const options = {
	entryPoints: [
		{ in: `${theme}/src/js/main.js`, out: 'main' },
		{ in: `${theme}/src/css/main.css`, out: 'main' },
		{ in: `${theme}/src/css/editor.css`, out: 'editor' },
	],
	outdir: `${theme}/dist`,
	bundle: true,
	minify: !watch,
	sourcemap: watch,
	format: 'esm',
	// motion.js becomes its own chunk, loaded only when motion is allowed.
	splitting: true,
	chunkNames: 'chunks/[name]-[hash]',
	target: ['es2020', 'chrome100', 'safari15', 'firefox100'],
	// Fonts are referenced from theme.json, never bundled into CSS.
	external: ['*.woff2'],
	logLevel: 'info',
};


if (watch) {
	const ctx = await esbuild.context(options);
	await ctx.watch();
	console.log('Watching theme src/ for changes…');
} else {
	// Chunk names carry a hash, so clear old ones first.
	rmSync(options.outdir, { recursive: true, force: true });
	await esbuild.build(options);
}
