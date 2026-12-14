// axe accessibility checks (WCAG 2.2 A and AA) on the key pages of the static export.
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { KEY_PAGES } from './helpers.mjs';

for (const path of KEY_PAGES) {
	test(`axe: ${path}`, async ({ page }) => {
		await page.goto(path);
		await page.waitForLoadState('load');
		const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
		const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} element(s), e.g. ${v.nodes[0].target.join(' ')}`);
		expect(summary).toEqual([]);
	});
}

test('axe: estimator result and quote form error states', async ({ page }) => {
	await page.goto('/estimate/');
	await page.locator('.hw-option__title', { hasText: 'Kitchen' }).first().click();
	for (let i = 0; i < 2; i++) await page.click('[data-est-next]');
	await page.locator('.hw-option__title', { hasText: 'Designer' }).first().click();
	await page.click('[data-est-next]');
	await page.locator('.hw-option__title', { hasText: 'In 1 to 3 months' }).first().click();
	await page.click('[data-est-next]');
	await expect(page.locator('[data-result-price]')).toContainText('$');
	let results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
	expect(results.violations.map((v) => v.id)).toEqual([]);

	// Start the quote form clean: the estimate above would otherwise fill in step 1.
	await page.evaluate(() => localStorage.clear());
	await page.goto('/contact/');
	await page.click('[data-q-next]');
	await expect(page.locator('[data-q-errors]')).toBeVisible();
	results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
	expect(results.violations.map((v) => v.id)).toEqual([]);
});
