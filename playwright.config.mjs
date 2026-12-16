// Playwright tests run against the static export (npm run export first).
// BASE_URL=https://… runs them against the published site instead; the export must
// have been built with the same SITE_URL.
import { defineConfig } from '@playwright/test';

const live = (process.env.BASE_URL || '').replace(/\/+$/, '');

export default defineConfig({
	testDir: 'tests',
	fullyParallel: true,
	reporter: [['list']],
	use: {
		baseURL: live || 'http://localhost:8080',
		channel: 'chrome',
	},
	webServer: live
		? undefined
		: {
				command: 'node tools/serve.mjs',
				url: 'http://localhost:8080/',
				reuseExistingServer: true,
			},
});
