import { readFile } from 'node:fs/promises';

import providers from '../../src/data/tesda/providers.json' with { type: 'json' };
import snapshot from '../../src/data/tesda/snapshot.json' with { type: 'json' };
import { expect, test } from '../test-config';

const finder = '/education/tesda';
const rows = providers.flatMap(({ name, listings }) =>
  listings.flatMap(({ courses, town, phone }) =>
    courses.map(course => ({ name, course, town, phone }))
  )
);
const sample = rows.find(
  r => r.course.startsWith('MTP-') && r.course.endsWith(' NC II')
)!;

test('combines filters and preserves them across reload and provider navigation', async ({
  page,
}) => {
  await page.goto(finder, { waitUntil: 'domcontentloaded' });
  await page
    .getByRole('searchbox', { name: 'Search programs or providers' })
    .fill(sample.name + ' ' + sample.course);
  await page
    .getByLabel('Municipality', { exact: true })
    .selectOption(sample.town);
  await page.getByLabel('Qualification', { exact: true }).selectOption('NC II');
  await page.getByLabel('Mobile training only').check();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(
    page.getByRole('heading', { name: sample.course, exact: true }).first()
  ).toBeVisible();
  const results = page.url();
  await page
    .getByRole('link', { name: sample.name, exact: true })
    .first()
    .click();
  await expect(
    page.getByText(sample.phone, { exact: true }).first()
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Verify with TESDA' }).first()
  ).toHaveAttribute(
    'href',
    'https://tesda.gov.ph/Tvi/Result?SearchCourse=&SearchIns=' +
      encodeURIComponent(sample.name) +
      '&SearchLoc=Aklan'
  );
  await page.getByRole('link', { name: 'Back to results' }).click();
  await expect(page).toHaveURL(results);
  await expect(page.getByLabel('Mobile training only')).toBeChecked();
});

test('chart filters the download and empty searches can be cleared', async ({
  page,
}) => {
  await page.goto(finder, { waitUntil: 'domcontentloaded' });
  await page
    .getByRole('button', { name: 'Qualification', exact: true })
    .press('Enter');
  await page
    .getByRole('button', { name: 'NC III', exact: true })
    .press('Enter');
  await expect(page.getByLabel('Qualification', { exact: true })).toHaveValue(
    'NC III'
  );
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download CSV' }).press('Enter');
  const csv = await readFile(await (await download).path(), 'utf8');
  const records = csv.trimEnd().split('\n').slice(1);
  expect(records).toHaveLength(
    rows.filter(r => /\bNC III\b/i.test(r.course)).length
  );
  expect(
    records.every(
      line => line.includes(',NC III,') && line.endsWith(',' + snapshot.checked)
    )
  ).toBe(true);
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
  await page.goto(
    '/search?q=' + encodeURIComponent(sample.name) + '&type=training',
    {
      waitUntil: 'domcontentloaded',
    }
  );
  await page.getByRole('link', { name: sample.name }).first().click();
  await expect(
    page.getByRole('heading', { name: sample.name, exact: true })
  ).toBeVisible();
  await expect(
    page.getByText(sample.course, { exact: false }).first()
  ).toBeVisible();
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
    page.getByRole('heading', {
      name: `${rows.length} listings · ${providers.length} providers`,
    })
  ).toBeVisible();
  await expect(
    page.locator('time[datetime="' + snapshot.checked + '"]')
  ).toBeVisible();
  const chart = page.getByRole('button', { name: 'View program chart' });
  if (await chart.isVisible()) await chart.click();
  await page.getByRole('button', { name: 'Kalibo', exact: true }).click();
  await expect(page.getByLabel('Municipality', { exact: true })).toHaveValue(
    'Kalibo'
  );
  await expect(
    page.getByRole('heading', {
      name: `${rows.filter(r => r.town === 'Kalibo').length} listings`,
    })
  ).toBeVisible();
});
