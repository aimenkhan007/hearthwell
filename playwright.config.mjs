// Playwright tests run against the static export (npm run export first).
import { defineConfig } from '@playwright/test';

export default defineConfig({
	testDir: 'tests',
	fullyParallel: true,
	reporter: [['list']],
	use: {
		baseURL: 'http://localhost:8080',
		channel: 'chrome',
	},
	webServer: {
		command: 'node tools/serve.mjs',
		url: 'http://localhost:8080/',
		reuseExistingServer: true,
	},
});
