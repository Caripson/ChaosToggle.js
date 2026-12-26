import { expect, test } from '@playwright/test';

test('landing mode buttons now expose distinct panic, celebration, and nuclear layers', async ({ page }) => {
  await page.goto('/docs/index.html');

  await page.locator('[data-landing-mode="celebration"]').first().click();
  await expect(page.locator('.ct-party-balloons')).toBeVisible();
  await expect(page.locator('.ct-popup')).toHaveCount(0);

  await page.locator('[data-landing-mode="panic"]').first().click();
  await expect(page.locator('.ct-panic-alarm')).toBeVisible();
  await expect(page.locator('.ct-reality-tear')).toHaveCount(0);

  await page.locator('[data-landing-mode="nuclear"]').first().click();
  await expect(page.locator('.ct-panic-alarm')).toBeVisible();
  await expect(page.locator('.ct-reality-tear')).toBeVisible();
});

test('playground gives effect feedback and supports inverted scroll setup', async ({ page }) => {
  await page.goto('/docs/demo/index.html');

  const sample = page.locator('#chaos-target');
  await expect(sample).toBeVisible();
  await expect(sample.evaluate((node) => node.scrollHeight > node.clientHeight)).resolves.toBe(true);

  await page.locator('[data-effect="autoTypo"]').click();
  await expect(page.locator('#ct-status')).toContainText('Type in the sample input');

  await page.locator('[data-effect="invertedScroll"]').click();
  await expect(page.locator('#ct-status')).toContainText('backwards');
});

test('the playground keeps pins in memory until storage is allowed', async ({ page }) => {
  const key = 'chaos-toggle:panel-favorites';
  const stored = () => page.evaluate(name => localStorage.getItem(name), key);
  const open = page.locator('[data-action="openPanel"]');
  const pin = page.locator('[data-effect-favorite="confetti"]');
  await page.goto('/docs/demo/index.html');
  await expect(page.locator('#ct-status')).toContainText('loaded');
  await open.click();
  await pin.click();
  await page.keyboard.press('Escape');
  await open.click();
  await expect(pin).toHaveClass(/active/);
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
  await page.locator('[data-allow="no"]').click();
  expect(await stored()).toBeNull();
  await page.locator('[data-allow="yes"]').click();
  expect(await stored()).toEqual('["confetti"]');
  await page.reload();
  await expect(page.locator('#ct-status')).toContainText('loaded');
  await open.click();
  await expect(pin).toHaveClass(/active/);
  await page.keyboard.press('Escape');
  await page.locator('[data-allow="no"]').click();
  expect(await stored()).toBeNull();
  expect(await page.context().cookies()).toEqual([]);
});
