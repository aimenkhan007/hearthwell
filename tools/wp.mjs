// Starts WordPress Playground with the theme, plugin and demo images mounted.
//
// Form settings come from the environment or a git-ignored .env file
// (see .env.example). With none set, the forms run in demo mode and send nothing.
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const KEYS = ['HEARTHWELL_FORM_ENDPOINT', 'HEARTHWELL_FORM_KEY'];

const fromFile = {};
if (existsSync('.env')) {
  for (const line of readFileSync('.env', 'utf8').split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match) fromFile[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}

const args = [
  'wp-playground-cli', 'server',
  `--port=${process.env.PORT || 9400}`,
  '--blueprint=playground/blueprint.json',
  '--mount=./wordpress/wp-content/themes/hearthwell:/wordpress/wp-content/themes/hearthwell',
  '--mount=./wordpress/wp-content/plugins/hearthwell-core:/wordpress/wp-content/plugins/hearthwell-core',
  '--mount=./assets:/wordpress/hearthwell-assets',
];

const set = [];
for (const key of KEYS) {
  const value = process.env[key] || fromFile[key];
  if (value) {
    args.push('--define', key, value);
    set.push(key);
  }
}
console.log(set.length ? `Forms: live mode (${set.join(', ')} set)` : 'Forms: demo mode (no HEARTHWELL_FORM_ENDPOINT set, nothing is sent)');

const child = spawn('npx', args, { stdio: 'inherit' });
child.on('exit', (code) => process.exit(code ?? 0));
