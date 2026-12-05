import { readFile } from 'node:fs/promises';

import { expect, test } from '../test-config';

const finder = '/education/tesda';

test('combines filters and preserves them across reload and provider navigation', async ({
  page,
}) => {
  await page.goto(finder, { waitUntil: 'domcontentloaded' });
  await page
    .getByRole('searchbox', { name: 'Search programs or providers' })
    .fill('Adolphus driving');
  await page
    .getByLabel('Municipality', { exact: true })
    .selectOption('Numancia');
  await page.getByLabel('Qualification', { exact: true }).selectOption('NC II');
  await page.getByLabel('Mobile training only').check();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(
    page.getByRole('heading', { name: '1 listing · 1 provider' })
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'MTP-Driving NC II' })
  ).toBeVisible();
  const results = page.url();
  await page.getByRole('link', { name: /Adolphus International/ }).click();
  await expect(page.getByText('09338640098/09778408829')).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Verify with TESDA' })
  ).toHaveAttribute(
    'href',
    /^https:\/\/tesda.gov.ph\/Tvi\/Result\?.*SearchIns=Adolphus/
  );
  await page.getByRole('link', { name: 'Back to results' }).click();
  await expect(page).toHaveURL(results);
  await expect(page.getByLabel('Mobile training only')).toBeChecked();
});

test('chart filters the download and empty searches can be cleared', async ({
  page,
}) => {
  await page.goto(finder + '?q=adolphus', { waitUntil: 'domcontentloaded' });
  await page
    .getByRole('button', { name: 'Qualification', exact: true })
    .press('Enter');
  await page.getByRole('button', { name: 'NC III', exact: true }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download CSV' }).click();
  const csv = await readFile(await (await download).path(), 'utf8');
  expect(csv.split('\n')).toHaveLength(3);
  expect(csv).toContain('MTP-Driving (Passenger Bus/Straight Truck) NC III');
  expect(csv).not.toContain('Driving NC II');
  await page
    .getByRole('searchbox', { name: 'Search programs or providers' })
    .fill('nomatchxyz');
  await expect(page.getByText(/No matching programs/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Download CSV' })).toHaveCount(
    0
  );
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(
    page.getByRole('button', { name: 'Show more programs' })
  ).toBeVisible();
  await page.getByRole('button', { name: 'Show more programs' }).click();
  await expect(page.locator('#results li').nth(20)).toBeVisible();
});

test('handles missing providers and narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto(finder + '/missing-school', {
    waitUntil: 'domcontentloaded',
  });
  await expect(
    page.getByRole('heading', { name: 'Training provider not found' })
  ).toBeVisible();
  await page.getByRole('link', { name: 'Back to results' }).click();
  await expect(
    page.getByRole('heading', { name: 'TESDA skills and training' })
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(320);
});

test('site search links to a registered provider', async ({ page }) => {
  await page.goto('/search?q=adolphus+driving&type=training', {
    waitUntil: 'domcontentloaded',
  });
  await page
    .getByRole('link', { name: /Driving NC II Adolphus/ })
    .first()
    .click();
  await expect(
    page.getByRole('heading', { name: /Adolphus International/ })
  ).toBeVisible();
  await expect(page.getByText('Driving NC II', { exact: true })).toBeVisible();
});

test('opens training from Services and filters by a municipality bar', async ({
  page,
}) => {
  await page.goto('/services', { waitUntil: 'load' });
  const menu = page.getByRole('button', { name: 'Open menu' });
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
  if (await page.evaluate(() => matchMedia('(width < 80rem)').matches))
    await menu.click();
  await page
    .getByRole('button', { name: 'Services', exact: true })
    .press('Enter');
  await page.getByRole('link', { name: 'TESDA training', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: '204 listings · 45 providers' })
  ).toBeVisible();
  const chart = page.getByRole('button', { name: 'View program chart' });
  if (await chart.isVisible()) await chart.click();
  await page.getByRole('button', { name: 'Kalibo', exact: true }).click();
  await expect(page.getByLabel('Municipality', { exact: true })).toHaveValue(
    'Kalibo'
  );
  await expect(
    page.getByRole('heading', { name: /95 listings/ })
  ).toBeVisible();
});
