// Playwright tests for the Shopify theme, run against the dev store (npm run test:shopify).
// The store is password protected: set SHOPIFY_STOREFRONT_PASSWORD in your shell (never commit it).
// SHOPIFY_THEME_ID previews an unpublished theme; leave it out to test the live theme.
import { defineConfig } from '@playwright/test';
import { STATE } from './tests-shopify/state.mjs';

const store = process.env.SHOPIFY_STORE || 'hearthwell-supply.myshopify.com';

export default defineConfig({
  testDir: 'tests-shopify',
  globalSetup: './tests-shopify/global-setup.mjs',
  // One worker: the dev store rate-limits cart requests (HTTP 429) when tests run in parallel.
  workers: 1,
  retries: 1,
  timeout: 60_000,
  reporter: [['list']],
  outputDir: 'test-results/shopify',
  use: {
    baseURL: `https://${store}`,
    channel: 'chrome',
    storageState: STATE,
  },
});
