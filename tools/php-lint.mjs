// Syntax check of every PHP file in the theme and plugin, through Playground's PHP.
import fs from 'node:fs';
import { runPhp } from './playground-php.mjs';

if (!fs.existsSync('wordpress/wp-content/plugins/hearthwell-core/vendor/autoload.php')) {
	console.error('Run npm run phpunit once first: it installs nikic/php-parser with the PHPUnit tools.');
	process.exit(1);
}
process.exit(runPhp(['/repo/tools/php-lint.php']).status ?? 1);
