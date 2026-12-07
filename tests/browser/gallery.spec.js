import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('browse, search, category/style filters, size, snippets, clipboard and downloads', async ({ page }, testInfo) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (text) => { window.__copied = text; } } }));
  await page.goto('/');
  await expect(page).toHaveTitle('Actix Icons — Small details. Endless possibilities.');
  await expect(page.locator('.site-header .wordmark')).toHaveText('actixicons');
  await expect(page.locator('script[src$="actix-icons.min.js"]')).toHaveCount(1);
  expect(await page.evaluate(() => typeof window.ActixIcons?.create)).toBe('function');
  await expect(page.locator('.icon-card')).toHaveCount(64);
  await expect(page.locator('#result-count')).toHaveText('2,908');
  await expect(page.locator('.site-header .version-pill')).toHaveText('v1.1.0 preview');
  await expect(page.locator('.install-commands')).toContainText('npm install actix-icons');
  await expect(page.locator('.install-commands')).toContainText('cargo add actix-icons');
  await expect(page.locator('.creator-credit')).toBeVisible();
  await expect(page.locator('.creator-credit')).toContainText('Created by Nour Yahyaoui');
  await expect(page.locator('.creator-credit a')).toHaveText('@Nour-yahyaoui');
  await expect(page.locator('.creator-credit a')).toHaveAttribute('href', 'https://github.com/Nour-yahyaoui');
  await expect(page.locator('[data-icon]:not(svg)')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  if (testInfo.project.name === 'desktop') await page.screenshot({ path: '.cache/gallery-desktop.png', fullPage: true });
  else await page.screenshot({ path: '.cache/gallery-mobile.png', fullPage: true });
  await page.getByRole('button', { name: 'Show more icons' }).click();
  await expect(page.locator('.icon-card')).toHaveCount(128);
  await page.locator('#search').fill('github');
  await expect(page.locator('.icon-card')).toHaveCount(1);
  await expect(page).toHaveURL(/q=github/);
  await page.locator('.icon-card').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.locator('#detail-name')).toHaveText('github');
  await page.getByRole('tab', { name: 'Rust', exact: true }).click();
  await expect(page.locator('#detail-code')).toContainText('icons::github()');
  await page.locator('#copy-code').click();
  await expect.poll(() => page.evaluate(() => window.__copied)).toContain('icons::github()');
  await page.getByRole('tab', { name: 'HTML', exact: true }).click();
  await expect(page.locator('#detail-code')).toContainText('data-icon="github"');
  const downloaded = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download SVG' }).click();
  const download = await downloaded;
  expect(download.suggestedFilename()).toBe('github.svg');
  expect(await readFile(await download.path(), 'utf8')).toContain('currentColor');
  await page.getByRole('button', { name: 'Close icon details' }).click();
  await page.locator('#search').fill('');
  await page.locator('[data-category="ai"]').click();
  await expect(page.locator('#result-count')).toHaveText('30');
  await expect(page.locator('#category-heading')).toHaveText('AI & machine learning');
  await page.locator('[data-category="all"]').click();
  await page.locator('#style-filter').selectOption('filled');
  await expect(page.locator('.icon-card')).toHaveCount(8);
  await page.locator('#size').fill('36');
  await expect(page.locator('#size-value')).toHaveText('36');
  expect(await page.locator('.icon-card svg').first().evaluate((svg) => getComputedStyle(svg).width)).toBe('36px');
  await page.locator('#search').fill('zzzz-no-matching-icons');
  await expect(page.locator('#empty-state')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.locator('#result-count')).toHaveText('2,908');
  const themeButton = page.locator('.theme-toggle');
  const previous = await page.locator('html').getAttribute('data-theme');
  await themeButton.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', previous === 'light' ? 'dark' : 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', previous === 'light' ? 'dark' : 'light');
  expect(errors).toEqual([]);
});

test('raw HTML browser global and real direct SVG paths', async ({ page, request }) => {
  await page.goto('/examples/raw-html.html');
  await expect(page.locator('.toolbar svg')).toHaveCount(4);
  await expect(page.locator('#result')).toHaveText('4 icons created');
  await expect(page.locator('svg[data-icon="settings"]')).toHaveAttribute('width', '32');
  await expect(page.locator('svg[data-icon="home"]')).toHaveAttribute('role', 'img');
  await expect(page.locator('svg[data-icon="plus"]')).toHaveAttribute('aria-hidden', 'true');
  await page.getByRole('button', { name: 'Run create() again' }).click();
  await expect(page.locator('#result')).toHaveText('0 icons replaced on repeat');
  for (const name of ['home', 'settings', 'github', 'heart-filled', 'a-arrow-down']) {
    const response = await request.get(`/icons/${name}.svg`);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('image/svg+xml');
    expect(await response.text()).toContain('viewBox="0 0 24 24"');
  }
  expect((await request.get('/icons/not-real.svg')).status()).toBe(404);
  expect((await request.get('/assets/actix-icons.min.js')).headers()['content-type']).toContain('javascript');
});

test('deep links, keyboard controls, documentation and license content', async ({ page }, testInfo) => {
  await page.goto('/?q=brain&category=ai&icon=brain-circuit');
  await expect(page.locator('#icon-dialog')).toBeVisible();
  await expect(page.locator('#detail-name')).toHaveText('brain-circuit');
  await page.keyboard.press('Escape');
  await expect(page.locator('#icon-dialog')).not.toBeVisible();
  if (testInfo.project.name === 'desktop') {
    await page.locator('body').click({ position: { x: 3, y: 300 } });
    await page.keyboard.press('/');
    await expect(page.locator('#search')).toBeFocused();
  }
  await page.goto('/documentation.html');
  await expect(page.locator('#installation')).toContainText('Actix Icons');
  await expect(page.locator('#rust')).toContainText('no_std');
  await expect(page.locator('#publishing')).toContainText('1.0.0 is published and ready to use');
  await expect(page.locator('.release-note')).toContainText('Stable release 1.0.0');
  await expect(page.locator('#installation')).toContainText('npm install actix-icons');
  await expect(page.locator('#rust')).toContainText('cargo add actix-icons');
  await expect(page.locator('#license')).toContainText('Copyright (c) 2026 Lucide');
  await expect(page.locator('#license')).toContainText('Cole Bemis');
  const ids = await page.locator('[id]').evaluateAll((elements) => elements.map((element) => element.id));
  expect(new Set(ids).size).toBe(ids.length);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('documentation routes serve full guides without client-side JavaScript', async ({ browser, baseURL }, testInfo) => {
  const { viewport, isMobile, hasTouch } = testInfo.project.use;
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport, isMobile, hasTouch });
  const page = await context.newPage();
  try {
    for (const route of ['/documentation.html', '/documentation/']) {
      const response = await page.goto(route);
      expect(response.status()).toBe(200);
      expect(await response.text()).not.toContain('<!-- GENERATED_DOCUMENTATION -->');
      await expect(page.locator('#installation')).toBeVisible();
      await expect(page.locator('#installation')).toContainText('npm install actix-icons');
      await expect(page.locator('#rust')).toContainText('cargo add actix-icons');
      await expect(page.locator('#installation pre').first()).toBeVisible();
      await page.locator('.docs-nav a[href="#rust"]').click();
      await expect(page).toHaveURL(/#rust$/);
      await expect(page.locator('#rust')).toBeInViewport();
      const css = await context.request.get(new URL(await page.locator('link[rel="stylesheet"]').getAttribute('href'), page.url()).href);
      expect(css.status()).toBe(200);
      expect(css.headers()['content-type']).toContain('text/css');
    }
  } finally {
    await context.close();
  }
});


test('requested icons and the 1.1.0 expansion are discoverable and usable', async ({ page, request }) => {
  await page.goto('/');
  for (const [query, canonical] of [['hand', 'hand'], ['chart', 'chart-column'], ['clock', 'clock'], ['chart-sankey', 'chart-sankey'], ['ai-agent', 'ai-agent']]) {
    await page.locator('#search').fill(query);
    const card = page.locator(`.icon-card[data-icon-name="${canonical}"]`);
    await expect(card).toBeVisible();
    await card.click();
    await expect(page.locator('#detail-name')).toHaveText(canonical);
    await page.getByRole('tab', { name: 'CDN', exact: true }).click();
    await expect(page.locator('#detail-code')).toContainText(`actix-icons@1.1.0/icons/${canonical}.svg`);
    await page.getByRole('button', { name: 'Close icon details' }).click();
    const response = await request.get(`/icons/${query}.svg`);
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain('viewBox="0 0 24 24"');
  }
  await page.goto('/documentation.html#license');
  await expect(page.locator('#license')).toContainText('Paweł Kuna');
});

test('missing-icon batch supports search, preview, snippets and SVG downloads', async ({ page, request }) => {
  await page.goto('/');
  const names = [
    'abc', 'access-point', 'adjustments-alt', 'address-book', 'campfire',
    'camera-ai', 'book-clone', 'arrow-autofit-content', 'artboard',
    'circle-heart', 'polaroid', 'database-edit', 'currency-dinar', 'mood-happy',
  ];
  for (const name of names) {
    await page.locator('#search').fill(name);
    const card = page.locator(`.icon-card[data-icon-name="${name}"]`);
    await expect(card).toBeVisible();
    await expect(card.locator('svg')).toHaveCount(1);
    await card.click();
    await expect(page.locator('#detail-name')).toHaveText(name);
    await page.getByRole('tab', { name: 'Rust', exact: true }).click();
    await expect(page.locator('#detail-code')).toContainText(`icons::${name.replaceAll('-', '_')}()`);
    await expect(page.locator('#download-svg')).toHaveAttribute('download', `${name}.svg`);
    await page.getByRole('button', { name: 'Close icon details' }).click();
    const response = await request.get(`/icons/${name}.svg`);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('image/svg+xml');
    expect(await response.text()).toContain('viewBox="0 0 24 24"');
  }
});
