// Checks every text/background pair the theme uses against WCAG AA (4.5:1).
// Reads the palette from theme.json so the check stays in step with the theme.
import { readFileSync } from 'node:fs';

const themeJson = JSON.parse(
  readFileSync(new URL('../wordpress/wp-content/themes/hearthwell/theme.json', import.meta.url), 'utf8')
);
const palette = Object.fromEntries(
  themeJson.settings.color.palette.map((c) => [c.slug, c.color])
);

// [foreground, background, where it is used]
const pairs = [
  ['charcoal', 'cream', 'body text'],
  ['charcoal', 'sand', 'text on panels'],
  ['charcoal', 'white', 'text on cards'],
  ['forest', 'cream', 'headings and links'],
  ['forest', 'sand', 'headings on panels'],
  ['cream', 'forest', 'text on green sections, footer'],
  ['sand', 'forest', 'muted text on green'],
  ['cream', 'forest-deep', 'footer text'],
  ['sand', 'forest-deep', 'muted footer text'],
  ['clay-light', 'forest-deep', 'footer link hover, icons'],
  ['white', 'clay-dark', 'primary button text'],
  ['clay-dark', 'cream', 'accent text, eyebrow labels'],
  ['clay-dark', 'white', 'accent text on cards'],
  ['clay-deep', 'sand', 'eyebrow labels on sand sections'],
  ['clay-deep', 'clay-light', 'accent text on the demo banner and disclaimers'],
  ['charcoal', 'clay-light', 'demo banner text'],
  ['muted', 'cream', 'secondary text'],
  ['muted', 'white', 'secondary text on cards; input and checkbox borders (needs 3:1)'],
  ['muted', 'sand', 'picker summary label, table units'],
  ['error', 'white', 'form error messages'],
  ['error', 'cream', 'estimator step errors'],
];

function luminance(hex) {
  const n = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(n.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

// The Shopify theme ships the same palette as settings_data.json defaults (color_<slug>).
const shopifyData = JSON.parse(
  readFileSync(new URL('../shopify/theme/config/settings_data.json', import.meta.url), 'utf8')
);
const shopifyPalette = { white: '#FFFFFF' };
for (const [key, value] of Object.entries(shopifyData.presets.Default)) {
  if (key.startsWith('color_')) shopifyPalette[key.slice(6).replace(/_/g, '-')] = value;
}
const shopifyPairs = [
  ['charcoal', 'cream', 'Shopify body text'],
  ['charcoal', 'white', 'Shopify cards, drawer footer, inputs'],
  ['charcoal', 'sand', 'Shopify panels, sold-out badge'],
  ['charcoal', 'clay-light', 'Shopify demo bar, badges'],
  ['forest', 'cream', 'Shopify headings, links, ghost buttons'],
  ['forest', 'sand', 'Shopify headings on sand, header icon hover'],
  ['forest', 'white', 'Shopify variant pills, quantity buttons'],
  ['cream', 'forest', 'Shopify announcement bar, selected pill, ghost hover, current page'],
  ['clay-light', 'forest', 'Shopify eyebrow on forest strip'],
  ['white', 'clay-dark', 'Shopify buttons, cart count'],
  ['white', 'clay-deep', 'Shopify button hover'],
  ['clay-dark', 'cream', 'Shopify eyebrows, link hover, brand sub'],
  ['clay-deep', 'sand', 'Shopify eyebrow on sand strip'],
  ['clay-deep', 'cream', 'Shopify sale price'],
  ['muted', 'cream', 'Shopify secondary text'],
  ['muted', 'white', 'Shopify input and pill borders, secondary text on cards'],
  ['muted', 'sand', 'Shopify secondary text on panels'],
  ['error', 'cream', 'Shopify form errors'],
  ['cream', 'forest-deep', 'Shopify footer text'],
  ['sand', 'forest-deep', 'Shopify footer secondary text'],
  ['clay-light', 'forest-deep', 'Shopify footer hover, brand sub, focus ring'],
];

let failed = 0;
for (const [fg, bg, use] of shopifyPairs) {
  const r = ratio(shopifyPalette[fg], shopifyPalette[bg]);
  if (r < 4.5) failed++;
  console.log(`${r >= 4.5 ? 'PASS' : 'FAIL'}  ${r.toFixed(2)}:1  ${fg} on ${bg}  (${use})`);
}

for (const [fg, bg, use] of pairs) {
  if (!palette[fg] || !palette[bg]) {
    console.error(`missing palette slug: ${!palette[fg] ? fg : bg}`);
    failed++;
    continue;
  }
  const r = ratio(palette[fg], palette[bg]);
  const ok = r >= 4.5;
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${r.toFixed(2)}:1  ${fg} on ${bg}  (${use})`);
}

// The brief's clay #C4693D is checked too, to document why buttons use clay-dark.
console.log(`INFO  ${ratio('#FFFFFF', '#C4693D').toFixed(2)}:1  white on brief clay #C4693D (large accents only)`);

if (failed) {
  console.error(`\n${failed} pair(s) below 4.5:1`);
  process.exit(1);
}
console.log(`\nAll ${pairs.length} WordPress and ${shopifyPairs.length} Shopify pairs reach 4.5:1`);
