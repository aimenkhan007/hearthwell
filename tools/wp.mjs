// npm run wp: WordPress Playground on http://127.0.0.1:9400 (PORT to change it),
// logged in as admin, with the theme and plugin mounted.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startPlayground } from './lib/playground.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT || 9400);
const { child, forms } = await startPlayground({ root, port });
const set = Object.keys(forms);
console.log(set.length ? `Forms: live mode (${set.join(', ')} set)` : 'Forms: demo mode (no HEARTHWELL_FORM_ENDPOINT set, nothing is sent)');
child.on('exit', (code) => process.exit(code ?? 0));
