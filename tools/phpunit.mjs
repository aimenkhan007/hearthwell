// PHPUnit for hearthwell-core (pure PHP, no WordPress) through Playground's PHP.
// Installs the Composer dev dependencies on the first run (Composer itself is downloaded
// once into tools/composer.phar, which is not committed).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runPhp } from './playground-php.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const composer = path.join(root, 'tools/composer.phar');
if (!fs.existsSync(composer)) {
	execFileSync('curl', ['-sSL', '-o', composer, 'https://getcomposer.org/download/latest-stable/composer.phar']);
}
const plugin = 'wordpress/wp-content/plugins/hearthwell-core';
const dir = `/repo/${plugin}`;
if (!fs.existsSync(path.join(root, plugin, 'vendor/bin/phpunit'))) {
	runPhp(['/repo/tools/composer.phar', `--working-dir=${dir}`, 'install', '--no-interaction', '--no-progress', '-q']);
}
const r = runPhp([`${dir}/vendor/bin/phpunit`, '-c', `${dir}/phpunit.xml.dist`, '--testdox', ...process.argv.slice(2)]);
process.exit(r.status ?? 1);
