// S5: collection filters (URL state, keyboard, back button, no-JS fallback) and axe on the
// main store pages.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const COLLECTION = '/collections/flooring';

const axe = (page) => new AxeBuilder({ page })
  .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
  .exclude('#PBarNextFrameWrapper')
  .exclude('#preview-bar-iframe');

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const hide = () => {
      const style = document.createElement('style');
      style.textContent = '#PBarNextFrameWrapper, #preview-bar-iframe { display: none !important; }';
      document.documentElement.append(style);
    };
    if (document.documentElement) hide();
    else document.addEventListener('DOMContentLoaded', hide);
  });
});

const count = (page) => page.locator('[data-facets-count]');
const countNumber = async (page) => Number((await count(page).textContent()).match(/\d+/)[0]);

/** The first enabled checkbox whose value narrows the list (fewer products than in total). */
async function narrowingCheckbox(page) {
  const total = await countNumber(page);
  const boxes = page.locator('.facet__check:not([disabled])');
  const n = await boxes.count();
  for (let i = 0; i < n; i += 1) {
    const box = boxes.nth(i);
    const label = await page.locator(`label[for="${await box.getAttribute('id')}"] .facet__value-count`).textContent();
    const matches = Number(label.match(/\d+/)[0]);
    if (matches > 0 && matches < total) return { box, matches, total };
  }
  throw new Error('No filter value narrows this collection');
}

test('a filter narrows the grid, updates the URL and works with the keyboard and Back', async ({ page }) => {
  await page.goto(COLLECTION);
  const { box, matches, total } = await narrowingCheckbox(page);
  const id = await box.getAttribute('id');
  const name = await box.getAttribute('name');

  await box.focus();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(new RegExp(`${name.replace(/\./g, '\\.')}=`));
  await expect(count(page)).toContainText(String(matches));
  await expect(page.locator('.product-grid > li')).toHaveCount(matches);
  await expect(page.locator('.facets__chips .chip')).toHaveCount(1);
  // Focus stays on the checkbox that was used.
  await expect(page.locator(`#${id}`)).toBeFocused();
  await expect(page.locator(`#${id}`)).toBeChecked();

  // Back restores the unfiltered list.
  await page.goBack();
  await expect(count(page)).toContainText(String(total));
  await expect(page.locator(`#${id}`)).not.toBeChecked();

  // Forward again, then remove the filter with its chip.
  await page.goForward();
  await expect(count(page)).toContainText(String(matches));
  await page.locator('.facets__chips .chip').first().click();
  await expect(count(page)).toContainText(String(total));
  await expect(page).not.toHaveURL(new RegExp(name.replace(/\./g, '\\.')));
});

test('a filtered address loads filtered, and sorting keeps the filter', async ({ page }) => {
  await page.goto(COLLECTION);
  const { box, matches } = await narrowingCheckbox(page);
  const query = `${await box.getAttribute('name')}=${encodeURIComponent(await box.getAttribute('value'))}`;

  await page.goto(`${COLLECTION}?${query}`);
  await expect(count(page)).toContainText(String(matches));
  await page.getByLabel('Sort by').selectOption('price-descending');
  await expect(page).toHaveURL(/sort_by=price-descending/);
  await expect(page).toHaveURL(new RegExp(query.split('=')[0].replace(/\./g, '\\.')));
  await expect(count(page)).toContainText(String(matches));
});

test('filters work without JavaScript', async ({ browser }) => {
  const { STATE } = await import('./state.mjs');
  const context = await browser.newContext({ javaScriptEnabled: false, storageState: STATE });
  const page = await context.newPage();
  await page.goto(COLLECTION);
  const box = page.locator('.facet__check:not([disabled])').first();
  await box.check();
  await page.locator('[data-facets-apply]').click();
  await expect(page).toHaveURL(/filter\./);
  await expect(page.locator('.facets__chips .chip')).toHaveCount(1);
  await context.close();
});

test('material, colour, finish and price filters are set up', async ({ page }) => {
  await page.goto(COLLECTION);
  const labels = await page.locator('.facet__summary > span:first-child').allTextContents();
  test.skip(!labels.some((l) => /material/i.test(l)), 'Turn the filters on in Search & Discovery first (README, S5).');
  for (const want of [/material/i, /colou?r/i, /finish/i, /price/i]) {
    expect(labels.some((l) => want.test(l)), `${want} filter`).toBe(true);
  }
  // Price bands are listed cheapest first, and the $0 samples never count.
  const bands = page.locator('.facet', { hasText: /price/i }).locator('.facet__label');
  await expect(bands.first()).toHaveText(/Under \$25|\$25 to \$99/);
  // Colour values carry a colour dot and their name. Groups are keyboard-operable <details>.
  const colour = page.locator('details.facet', { hasText: /colou?r/i });
  if (!(await colour.evaluate((d) => d.open))) {
    await colour.locator('summary').focus();
    await page.keyboard.press('Enter');
  }
  await expect(colour.locator('.facet__swatch').first()).toBeVisible();
  await expect(colour.locator('.facet__label').first()).toHaveText(/\w+/);
});

for (const [name, path] of [
  ['home', '/'],
  ['collection with filters', COLLECTION],
  ['product', '/products/arlo-round-knob'],
  ['cart', '/cart'],
]) {
  test(`axe: ${name} has no WCAG A or AA violations`, async ({ page }) => {
    await page.goto(path);
    const results = await axe(page).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
}
