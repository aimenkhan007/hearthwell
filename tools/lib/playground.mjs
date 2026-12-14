// Starts WordPress Playground with the theme, plugin and demo images mounted, and
// the demo content seeded by playground/blueprint.json.
//
// Form settings come from the environment or a git-ignored .env file (see
// .env.example). With none set, the forms run in demo mode and send nothing.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const FORM_KEYS = ['HEARTHWELL_FORM_ENDPOINT', 'HEARTHWELL_FORM_KEY'];

/** Form settings from the environment, then .env. */
export function formSettings(root) {
	const fromFile = {};
	const envFile = join(root, '.env');
	if (existsSync(envFile)) {
		for (const line of readFileSync(envFile, 'utf8').split('\n')) {
			const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
			if (match) fromFile[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
		}
	}
	return Object.fromEntries(FORM_KEYS.map((key) => [key, process.env[key] || fromFile[key] || '']).filter(([, value]) => value));
}

/**
 * Starts Playground. Resolves once WordPress answers.
 *
 * @param {{root: string, port: number, login?: boolean, stdio?: 'inherit'|'pipe'}} options
 *   login: false gives a logged-out site, as visitors see it (used for the static export).
 * @returns {Promise<{url: string, child: import('node:child_process').ChildProcess, stop: () => void, forms: object}>}
 */
export function startPlayground({ root, port, login = true, stdio = 'inherit' }) {
	let blueprint = 'playground/blueprint.json';
	if (!login) {
		const data = JSON.parse(readFileSync(join(root, blueprint), 'utf8'));
		data.login = false;
		const dir = join(root, 'node_modules/.cache/hearthwell');
		mkdirSync(dir, { recursive: true });
		blueprint = join(dir, 'blueprint-logged-out.json');
		writeFileSync(blueprint, JSON.stringify(data, null, '\t'));
	}

	const args = [
		'wp-playground-cli', 'server',
		`--port=${port}`,
		`--blueprint=${blueprint}`,
		'--mount=./wordpress/wp-content/themes/hearthwell:/wordpress/wp-content/themes/hearthwell',
		'--mount=./wordpress/wp-content/plugins/hearthwell-core:/wordpress/wp-content/plugins/hearthwell-core',
		'--mount=./assets:/wordpress/hearthwell-assets',
	];
	const forms = formSettings(root);
	for (const [key, value] of Object.entries(forms)) args.push('--define', key, value);

	const child = spawn('npx', args, { cwd: root, stdio: stdio === 'inherit' ? 'inherit' : ['ignore', 'pipe', 'pipe'], detached: stdio !== 'inherit' });
	const url = `http://127.0.0.1:${port}`;
	const stop = () => {
		try {
			// Stop the whole process group (npx and the Playground workers).
			if (stdio !== 'inherit') process.kill(-child.pid, 'SIGTERM');
			else child.kill('SIGTERM');
		} catch {
			// Already stopped.
		}
	};

	if (stdio === 'inherit') return Promise.resolve({ url, child, stop, forms });

	return new Promise((resolve, reject) => {
		let log = '';
		const onData = (chunk) => {
			log += chunk;
			if (/Ready!/.test(log)) resolve({ url, child, stop, forms });
		};
		child.stdout.on('data', onData);
		child.stderr.on('data', onData);
		child.on('exit', (code) => reject(new Error(`Playground exited (${code}) before it was ready:\n${log.slice(-2000)}`)));
		setTimeout(() => {
			stop();
			reject(new Error(`Playground did not start within 5 minutes:\n${log.slice(-2000)}`));
		}, 300000);
	});
}
