// Enters the storefront password once and, if SHOPIFY_THEME_ID is set, opens the theme preview,
// then saves the cookies (minus any cart) for every test. A saved session younger than 12 hours
// is reused, so repeated runs do not trip Shopify's bot check on the password page.
import { chromium } from '@playwright/test';
import { existsSync, statSync, readFileSync, writeFileSync } from 'node:fs';
import { STATE } from './state.mjs';

const FRESH_MS = 12 * 60 * 60 * 1000;

async function stillValid(browser, baseURL) {
  if (!existsSync(STATE) || Date.now() - statSync(STATE).mtimeMs > FRESH_MS) return false;
  const context = await browser.newContext({ storageState: STATE });
  const page = await context.newPage();
  await page.goto(`${baseURL}/collections/all`);
  const ok = !new URL(page.url()).pathname.startsWith('/password');
  await context.close();
  return ok;
}

export default async function globalSetup(config) {
  const { baseURL } = config.projects[0].use;
  const browser = await chromium.launch({ channel: 'chrome' });
  if (!(await stillValid(browser, baseURL))) {
    const password = process.env.SHOPIFY_STOREFRONT_PASSWORD;
    if (!password) throw new Error('Set SHOPIFY_STOREFRONT_PASSWORD to the dev store password.');
    const page = await browser.newPage();
    await page.goto(`${baseURL}/password`);
    await page.fill('input[type="password"]', password);
    await page.press('input[type="password"]', 'Enter');
    try {
      await page.waitForURL((url) => !url.pathname.startsWith('/password'), { timeout: 20_000 });
    } catch {
      const text = await page.locator('body').innerText();
      throw new Error(text.includes('verified')
        ? 'Shopify is showing a bot check on the password page. Wait a few minutes and run again.'
        : 'The storefront password was not accepted.');
    }
    if (process.env.SHOPIFY_THEME_ID) await page.goto(`${baseURL}/?preview_theme_id=${process.env.SHOPIFY_THEME_ID}`);
    await page.context().storageState({ path: STATE });
  }
  await browser.close();
  // Every test starts with an empty cart of its own.
  const state = JSON.parse(readFileSync(STATE, 'utf8'));
  state.cookies = state.cookies.filter((c) => !c.name.startsWith('cart'));
  writeFileSync(STATE, JSON.stringify(state));
}
