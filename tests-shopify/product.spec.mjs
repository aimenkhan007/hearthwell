// S3: swatches, flooring calculator, free samples (limit 5), cart drawer, keyboard and axe.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const FLOOR = '/products/hollis-engineered-oak-plank';
const SAMPLE_PRODUCTS = [
  '/products/hollis-engineered-oak-plank',
  '/products/brookmere-luxury-vinyl-plank',
  '/products/arden-gloss-subway-tile',
  '/products/penn-hex-mosaic',
  '/products/copse-laminate-plank',
  '/products/greystone-porcelain-24',
];

// Shopify's own preview bar is not part of the theme.
const axe = (page) => new AxeBuilder({ page })
  .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
  .exclude('#PBarNextFrameWrapper')
  .exclude('#preview-bar-iframe');

// Shopify's preview bar (only shown while previewing an unpublished theme) is fixed to the
// bottom of the page and would catch clicks meant for the theme, so tests hide it.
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

test('swatches change the close-up, the room view and the URL', async ({ page }) => {
  await page.goto(FLOOR);
  const main = page.locator('[data-main-figure] img');
  const room = page.locator('[data-room-figure] img');
  await expect(main).toHaveAttribute('src', /honey/);
  await expect(room).toHaveAttribute('src', /honey--room/);

  await page.locator('label.variant-picker__pill', { hasText: /^Smoked$/ }).click();
  await expect(main).toHaveAttribute('src', /smoked/);
  await expect(room).toHaveAttribute('src', /smoked--room/);
  await expect(page.locator('[data-room-caption]')).toHaveText('Smoked');
  await expect(page).toHaveURL(/variant=\d+/);

  // Keyboard: arrow keys move through the radio group.
  await page.locator('input[value="Smoked"]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(main).toHaveAttribute('src', /ash-grey/);
  await expect(page.locator('[data-option-selected="0"]')).toHaveText('Ash grey');
});

test('flooring calculator adds 10% waste and rounds up to whole boxes', async ({ page }) => {
  await page.goto(FLOOR);
  // 200 sq ft + 10% = 220 sq ft; 220 / 22.6 per box = 9.73, so 10 boxes.
  await page.getByLabel('Room size (square feet)').fill('200');
  const output = page.locator('[data-calc-output]');
  await expect(output).toContainText('220 sq ft');
  await expect(output).toContainText('10 boxes');
  await page.getByRole('button', { name: 'Use 10 boxes' }).click();
  await expect(page.locator('[data-quantity]')).toHaveValue('10');

  await page.getByLabel('Room size (square feet)').fill('0');
  await expect(output).toContainText('between 1 and 20,000');
});

test('add to cart opens the drawer, Escape closes it and returns focus', async ({ page }) => {
  await page.goto(FLOOR);
  const add = page.getByRole('button', { name: 'Add to cart' });
  await add.focus();
  await page.keyboard.press('Enter');
  const drawer = page.locator('#CartDrawer');
  await expect(drawer).toBeVisible();
  await expect(drawer.locator('.cart-line')).toHaveCount(1);
  await expect(page.locator('[data-cart-count]')).toHaveText('1');
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(add).toBeFocused();
});

test('free samples are limited to 5 per order, with a progress bar', async ({ page }) => {
  for (const [i, path] of SAMPLE_PRODUCTS.slice(0, 5).entries()) {
    await page.goto(path);
    await page.getByRole('button', { name: 'Add free sample' }).click();
    const drawer = page.locator('#CartDrawer');
    await expect(drawer).toBeVisible();
    await expect(drawer.locator('.sample-progress__label')).toHaveText(`${i + 1} of 5 free samples`);
    await expect(drawer.getByRole('progressbar')).toHaveAttribute('aria-valuenow', String(i + 1));
  }
  await expect(page.locator('#CartDrawer .cart-line--sample').first()).toContainText('Free');
  await expect(page.locator('#CartDrawer .cart-line__property').first()).toContainText('Sample of:');

  // The sixth sample is refused in the browser and the cart is unchanged.
  await page.goto(SAMPLE_PRODUCTS[5]);
  await page.getByRole('button', { name: 'Add free sample' }).click();
  await expect(page.locator('[data-sample-form] [data-form-error]')).toContainText('already have 5 free samples');
  const cart = await page.evaluate(() => fetch('/cart.js').then((r) => r.json()));
  expect(cart.item_count).toBe(5);

  // Raising a sample line in the cart is refused too.
  await page.goto('/cart');
  await page.locator('.cart-line--sample').first().getByRole('button', { name: /Increase quantity/ }).click();
  await expect(page.locator('[data-sample-error]')).toContainText('limited to 5');
  const after = await page.evaluate(() => fetch('/cart.js').then((r) => r.json()));
  expect(after.item_count).toBe(5);
});

test('product page and cart have no WCAG A or AA violations', async ({ page }) => {
  await page.goto(FLOOR);
  const product = await axe(page).analyze();
  expect(product.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);

  await page.getByRole('button', { name: 'Add free sample' }).click();
  await expect(page.locator('#CartDrawer')).toBeVisible();
  const drawer = await axe(page).include('#CartDrawer').analyze();
  expect(drawer.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);

  await page.goto('/cart');
  const cart = await axe(page).analyze();
  expect(cart.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
});

test('cards show the box price and a sample badge, never $0.00', async ({ page }) => {
  await page.goto('/collections/flooring');
  const card = page.locator('.product-card', { hasText: 'Hollis Engineered Oak Plank' });
  await expect(card.locator('.price__now')).toHaveText('$129.00');
  await expect(card.locator('.badge')).toHaveText('Free sample');
  await expect(card.locator('.card-swatches__text')).toHaveText('4 colours');
  await expect(page.locator('.price__now', { hasText: '$0.00' })).toHaveCount(0);
});
