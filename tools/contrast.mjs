// Checks every text/background pair the two themes use against WCAG AA, in every colour preset.
// Reads assets/tokens/tokens.css (the one tokens file both themes share), so the check can never
// drift from the real colours. Text needs 4.5:1; borders that mark a field or control need 3:1.
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../assets/tokens/tokens.css', import.meta.url), 'utf8');
const presets = {};
for (const m of css.matchAll(/((?:\[data-preset="[a-z]"\]|:root)[^{]*)\{([^}]*)\}/g)) {
	const ids = [...m[1].matchAll(/data-preset="([a-z])"/g)].map((x) => x[1]);
	if (!ids.length) continue;
	const vars = Object.fromEntries([...m[2].matchAll(/--hw-([a-z0-9-]+):\s*([^;]+);/g)].map((x) => [x[1], x[2].trim()]));
	for (const id of ids) presets[id] = vars;
}

function rgba(value) {
	const hex = value.match(/^#([0-9a-f]{6})$/i);
	if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)).concat(1);
	const fn = value.match(/^rgb\((\d+) (\d+) (\d+)(?: \/ ([\d.]+))?\)$/);
	if (fn) return [+fn[1], +fn[2], +fn[3], fn[4] === undefined ? 1 : +fn[4]];
	throw new Error(`unreadable colour ${value}`);
}
const over = (top, under) => top.slice(0, 3).map((c, i) => c * top[3] + under[i] * (1 - top[3])).concat(1);
const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// [foreground, background, where it is used, minimum]
const TEXT = 4.5, UI = 3;
const pairs = [
	['ink', 'paper', 'body text, headings', TEXT],
	['ink', 'paper-2', 'text on light panels', TEXT],
	['ink', 'white', 'text on cards, inputs', TEXT],
	['muted', 'paper', 'secondary text', TEXT],
	['muted', 'paper-2', 'secondary text on panels', TEXT],
	['muted', 'white', 'secondary text on cards, hints', TEXT],
	['paper', 'ink', 'text on dark sections, footer', TEXT],
	['white', 'ink', 'text on dark sections', TEXT],
	['paper', 'ink-2', 'text on raised dark cards', TEXT],
	['muted-on-dark', 'ink', 'secondary text on dark, footer links', TEXT],
	['muted-on-dark', 'ink-2', 'secondary text on dark cards', TEXT],
	['brand-on-dark', 'ink', 'eyebrows, numbers and highlights on dark', TEXT],
	['brand-on-dark', 'ink-2', 'highlights on dark cards', TEXT],
	['on-brand', 'brand', 'primary buttons, highlight marker, badges', TEXT],
	['on-brand', 'brand-hover', 'primary button hover', TEXT],
	['on-accent', 'accent', 'accent strips, sale badges, marquee', TEXT],
	['accent-text', 'paper', 'eyebrows, links, accent text on light', TEXT],
	['accent-text', 'paper-2', 'eyebrows on light panels', TEXT],
	['accent-text', 'white', 'links and accents on cards', TEXT],
	['error', 'white', 'form errors on cards', TEXT],
	['error', 'paper', 'form errors on the page', TEXT],
	['success', 'white', 'form success on cards', TEXT],
	['line-strong', 'white', 'input, checkbox and pill borders', UI],
	['line-strong', 'paper', 'control borders on the page', UI],
	['ink', 'brand', 'focus ring and outline on brand buttons', UI],
	['accent-text', 'paper', 'focus ring on light', UI],
	['brand-on-dark', 'ink', 'focus ring on dark', UI],
];

let failed = 0;
for (const [id, vars] of Object.entries(presets)) {
	const c = (name) => rgba(vars[name]);
	console.log(`\nPreset ${id.toUpperCase()}`);
	const rows = pairs.map(([fg, bg, use, min]) => [fg, bg, use, min, ratio(c(fg), c(bg))]);
	// Text over photos: the overlay is checked against the worst case, a pure white photo.
	const shade = over(c('overlay'), [255, 255, 255, 1]);
	rows.push(['paper', 'overlay on a white photo', 'hero and photo-card text', TEXT, ratio(c('paper'), shade)]);
	rows.push(['white', 'overlay on a white photo', 'hero and photo-card text', TEXT, ratio(c('white'), shade)]);
	for (const [fg, bg, use, min, r] of rows) {
		const ok = r >= min;
		if (!ok) failed++;
		console.log(`${ok ? 'PASS' : 'FAIL'}  ${r.toFixed(2).padStart(5)}:1  ${fg} on ${bg}  (${use}${min === UI ? ', 3:1' : ''})`);
	}
}
const total = Object.keys(presets).length * (pairs.length + 2);
console.log(failed ? `\n${failed} of ${total} pairs fail` : `\nAll ${total} pairs pass in ${Object.keys(presets).length} presets (text 4.5:1, control borders 3:1)`);
process.exit(failed ? 1 : 0);
