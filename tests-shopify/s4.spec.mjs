// S4: 3D fixture viewer (load, recolour, reduced motion) and the room kit bundle builder.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const FAUCET = '/products/calder-bridge-kitchen-faucet';
const KITS = '/pages/room-kits';

const axe = (page) => new AxeBuilder({ page })
  .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
  .exclude('#PBarNextFrameWrapper')
  .exclude('#preview-bar-iframe')
  .exclude('model-viewer'); // Shopify's viewer UI is not part of the theme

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

const finishColour = (page) => page.evaluate(() => {
  const mv = document.querySelector('[data-viewer3d] model-viewer');
  const m = mv?.model?.materials.find((x) => x.name === 'finish');
  return m ? m.pbrMetallicRoughness.baseColorFactor.map((n) => n.toFixed(3)).join(',') : null;
});

async function openViewer(page) {
  await page.goto(FAUCET);
  const open = page.getByRole('button', { name: /view in 3d/i });
  await open.scrollIntoViewIfNeeded();
  await open.click();
  const mv = page.locator('[data-viewer3d] model-viewer');
  await expect(mv).toBeVisible();
  await expect.poll(() => mv.evaluate((el) => el.loaded === true), { timeout: 30_000 }).toBe(true);
  return mv;
}

test('3D viewer loads the model and follows the finish swatch', async ({ page }) => {
  const mv = await openViewer(page);
  await expect(mv).toHaveAttribute('camera-controls', /.*/);
  await expect(mv).toHaveAttribute('alt', /.+/);
  await expect(mv).toHaveAttribute('auto-rotate', '');
  await expect(mv).toBeFocused();
  const before = await finishColour(page);
  expect(before).not.toBeNull();

  const pills = page.locator('label.variant-picker__pill');
  await pills.nth(1).click();
  await expect.poll(() => finishColour(page)).not.toBe(before);
  expect((await axe(page).analyze()).violations).toEqual([]);
});

test('3D viewer does not auto-rotate with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const mv = await openViewer(page);
  await expect(mv).not.toHaveAttribute('auto-rotate', /.*/);
});

test('room kit builder totals the kit and adds it in one request', async ({ page }) => {
  await page.goto(KITS);
  const total = page.locator('[data-bundle-total]');
  const lines = page.locator('[data-bundle-lines] li');
  await expect(lines).toHaveCount(4);
  const first = await total.textContent();
  expect(first).toMatch(/^\$[\d,]+\.\d\d$/);

  // Changing a product in a step changes the live total.
  const step = page.locator('[data-kit-panel="a"] [data-step]').first();
  await step.locator('.bundle-option__card').nth(1).click();
  await expect(total).not.toHaveText(first);

  // The second kit swaps the steps.
  await page.locator('.bundle__kit-label').nth(1).click();
  await expect(page.locator('[data-kit-panel="a"]')).toBeHidden();
  await expect(page.locator('[data-kit-panel="b"]')).toBeVisible();
  await expect(lines).toHaveCount(4);
  const kitTitle = await page.locator('input[name="kit"]:checked').getAttribute('data-kit-title');

  const adds = [];
  page.on('request', (r) => { if (r.url().includes('/cart/add')) adds.push(r); });
  await page.getByRole('button', { name: /add kit to cart/i }).click();
  await expect(page.locator('dialog[open]')).toBeVisible();
  expect(adds).toHaveLength(1);
  const body = adds[0].postDataJSON();
  expect(body.items).toHaveLength(4);
  const ids = new Set(body.items.map((i) => i.properties._bundle_id));
  expect(ids.size).toBe(1);
  for (const item of body.items) expect(item.properties['Room kit']).toBe(kitTitle);
  expect(body.items.find((i) => i.quantity === 10)).toBeTruthy(); // drawer pulls x10
});

test('room kit page has no axe violations', async ({ page }) => {
  await page.goto(KITS);
  expect((await axe(page).analyze()).violations).toEqual([]);
});
