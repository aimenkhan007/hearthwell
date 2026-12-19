// Builds the WordPress theme's CSS and JS with esbuild. `--watch` rebuilds on change.
// Also copies the shared design tokens and the two font files into the Shopify theme, so both
// themes always use the same colours, type and radii (assets/tokens/tokens.css is the source).
import * as esbuild from 'esbuild';
import { copyFileSync, rmSync } from 'node:fs';

const shared = [
	['assets/tokens/tokens.css', 'shopify/theme/assets/tokens.css'],
	['node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2', 'wordpress/wp-content/themes/hearthwell/assets/fonts/bricolage-grotesque-latin-wght-normal.woff2'],
	['node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2', 'shopify/theme/assets/bricolage-grotesque-latin-wght-normal.woff2'],
	['node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', 'wordpress/wp-content/themes/hearthwell/assets/fonts/inter-latin-wght-normal.woff2'],
	['node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', 'shopify/theme/assets/inter-latin-wght-normal.woff2'],
];
for (const [from, to] of shared) copyFileSync(from, to);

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
