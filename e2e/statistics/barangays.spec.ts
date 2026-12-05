import { readFile } from 'node:fs/promises';
import { expect, test } from '../test-config';

const base = '/statistics/barangays';
test.beforeEach(async ({ page }) => {
  await page.route('**/*.tile.openstreetmap.org/**', r => r.abort());
});

test('browses all barangays and filters both the list and boundaries without tiles', async ({
  page,
}) => {
  await page.goto('/statistics', { waitUntil: 'domcontentloaded' });
  await page.getByRole('link', { name: 'Barangays', exact: true }).click();
  const results = page.getByRole('list', { name: 'Barangay results' });
  const paths = page.locator('.leaflet-interactive');
  await expect(page.getByText(/634,422 residents/)).toBeVisible();
  await expect(results.getByRole('link')).toHaveCount(327);
  await expect(paths).toHaveCount(327);
  await page.getByLabel('Municipality', { exact: true }).selectOption('kalibo');
  await expect(page.getByText(/93,218 residents/)).toBeVisible();
  await expect(paths).toHaveCount(16);
  await page
    .getByLabel('Classification', { exact: true })
    .selectOption('Urban');
  await page
    .getByRole('searchbox', { name: 'Search barangays' })
    .fill('poblacion');
  await expect(results.getByRole('link')).toHaveCount(1);
  await expect(paths).toHaveCount(1);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await results.getByRole('link', { name: /Poblacion Kalibo/ }).click();
  await expect(page).toHaveURL(/barangays\/0600407013$/);
  await expect(
    page.getByRole('heading', { name: 'Poblacion, Kalibo' })
  ).toBeVisible();
  await expect(page.getByText('#2 of 16')).toBeVisible();
  await page.goBack();
  await expect(
    page.getByRole('searchbox', { name: 'Search barangays' })
  ).toHaveValue('poblacion');
});

test('global search opens a stable four-census profile with town links', async ({
  page,
}) => {
  await page.goto('/search?q=0600412010', { waitUntil: 'domcontentloaded' });
  await page
    .getByRole('link', { name: /Manoc-Manoc, Malay/ })
    .first()
    .click();
  await expect(page).toHaveURL(/barangays\/0600412010$/);
  await expect(page.getByText('22,207', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('12,526', { exact: true })).toBeVisible();
  await expect(page.getByText('#1 of 17')).toBeVisible();
  await page.getByRole('link', { name: 'Town hall and officials' }).click();
  await page
    .getByRole('link', { name: 'Barangays in Malay', exact: true })
    .click();
  await expect(page.getByText(/64,723 residents/)).toBeVisible();
  await expect(
    page.getByRole('list', { name: 'Barangay results' }).getByRole('link')
  ).toHaveCount(17);
});

test('exports the filtered records including leading zeros and unfiltered ranks', async ({
  page,
}) => {
  await page.goto(base + '?q=poblacion&sort=name', {
    waitUntil: 'domcontentloaded',
  });
  const event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download CSV' }).click();
  const file = await event;
  const csv = await readFile(await file.path(), 'utf8');
  expect(csv.split('\n')).toHaveLength(18);
  expect(csv).toContain(
    '0600407013,Poblacion,Kalibo,Urban,11018,11751,12000,12276,2,2.30'
  );
});

test('handles bad links, empty filters and resetting a narrow screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto(base + '/unknown', { waitUntil: 'domcontentloaded' });
  await expect(
    page.getByRole('heading', { name: 'Barangay not found' })
  ).toBeVisible();
  await page.getByRole('link', { name: 'Browse all barangays' }).click();
  const input = page.getByRole('searchbox', { name: 'Search barangays' });
  await input.fill('no-such-barangay');
  await expect(page.getByText('No matching barangays')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Download CSV' })
  ).toBeDisabled();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await page.getByLabel('Sort barangays').selectOption('growth');
  await expect(page).toHaveURL(/sort=growth/);
  await expect(page.locator('.leaflet-interactive')).toHaveCount(327);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(320);
  await input.fill('laguinbanua west');
  await page.getByRole('link', { name: /Laguinbanua West/ }).click();
  await expect(
    page.getByRole('heading', { name: /Laguinbanua West, Numancia/ })
  ).toBeVisible();
  await expect(page.locator('.leaflet-interactive')).toHaveCount(1);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(320);
});

test('opens the single matching barangay from the map', async ({ page }) => {
  await page.goto(base + '?q=0600412010', { waitUntil: 'domcontentloaded' });
  const boundary = page.locator('.leaflet-interactive');
  await expect(boundary).toHaveCount(1);
  await boundary.click();
  await expect(
    page.getByRole('heading', { name: 'Manoc-Manoc, Malay' })
  ).toBeVisible();
  await page.getByRole('button', { name: 'Back to barangays' }).click();
  await expect(page).toHaveURL(base + '?q=0600412010');
});

test('Back restores the filtered directory after opening and reloading a profile', async ({
  page,
}) => {
  const filtered = base + '?town=kalibo&type=Urban&sort=name&q=poblacion';
  await page.goto(filtered, { waitUntil: 'domcontentloaded' });
  await page.getByRole('link', { name: /Poblacion Kalibo/ }).click();
  await expect(page).toHaveURL(/barangays\/0600407013$/);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Back to barangays' }).click();
  await expect(page).toHaveURL(filtered);
  await expect(
    page.getByRole('list', { name: 'Barangay results' }).getByRole('link')
  ).toHaveCount(1);
});

test('Back on a shared profile opens all barangays', async ({ page }) => {
  await page.goto(base + '/0600407013', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Back to barangays' }).click();
  await expect(page).toHaveURL(base);
  await expect(
    page.getByRole('list', { name: 'Barangay results' }).getByRole('link')
  ).toHaveCount(327);
});
