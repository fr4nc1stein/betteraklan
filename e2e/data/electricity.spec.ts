import { expect, test } from '../test-config';

import rates from '../../src/data/akelco.json' with { type: 'json' };

const months = Object.keys(rates) as (keyof typeof rates)[];
const latest = months[months.length - 1];
const url = '/data/electricity';
test('prices the selected month and accepts a personal rate without putting readings in the URL', async ({
  page,
}) => {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.getByLabel('Monthly usage').fill('150');
  await expect(page.getByRole('button', { name: / per kWh,/ })).toHaveCount(
    months.length
  );
  await expect(page.getByLabel('Rate source')).toHaveValue(latest);
  await expect(
    page.getByText('Reviewed rates through ' + latest, { exact: false })
  ).toBeVisible();
  const total = page.getByLabel('Estimated monthly cost');
  await expect(total).toBeVisible();
  await page
    .getByRole('button', {
      name: 'May 2026, ₱' + rates['May 2026'].toFixed(4) + ' per kWh',
    })
    .click();
  await expect(page.getByLabel('Rate source')).toHaveValue('May 2026');
  await expect(total).toHaveText(
    new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
    }).format((Math.round(rates['May 2026'] * 10000) * 150) / 10000)
  );
  await page.getByLabel('Rate source').selectOption('custom');
  await expect(total).toHaveCount(0);
  await page.getByLabel('Your rate').fill('14.25');
  await expect(total).toHaveText('₱2,137.50');
  expect(new URL(page.url()).search).toBe('');
});

test('calculates meter differences and protects low-use households from the wrong rate', async ({
  page,
}) => {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Meter readings' }).click();
  await page.getByLabel('Previous reading').fill('7230.4');
  await page.getByLabel('Current reading').fill('7210');
  await expect(page.getByText(/must be higher/)).toBeVisible();
  await page.getByLabel('Current reading').fill('7250.4');
  await expect(page.getByText(/Below 21 kWh, choose/)).toBeVisible();
  await expect(page.getByText(/14.4 kWh over/)).toBeVisible();
  await expect(
    page.getByText(/Check your household usage and rate/)
  ).toBeVisible();
  await page.getByLabel('Rate source').selectOption('custom');
  await page.getByLabel('Your rate').fill('9.50');
  await expect(page.getByLabel('Estimated monthly cost')).toHaveText('₱190.00');
  await page.getByRole('button', { name: 'Reset example' }).click();
  await expect(page.getByLabel('Monthly usage')).toHaveValue('150');
  await expect(page.getByLabel('Rate source')).toHaveValue(latest);
});

test('shows appliance savings without double counting household use', async ({
  page,
}) => {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.getByLabel('Rate source').selectOption('custom');
  await page.getByLabel('Your rate').fill('15');
  await expect(page.getByText('₱54.00', { exact: true })).toBeVisible();
  await page.getByRole('textbox', { name: 'Power', exact: true }).fill('1000');
  await page.getByLabel('Hours per day', { exact: true }).fill('3');
  await page.getByLabel('Days of use').fill('20');
  await expect(page.getByText('₱900.00', { exact: true })).toBeVisible();
  await expect(page.getByText('₱600.00', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Estimated monthly cost')).toHaveText(
    '₱2,250.00'
  );
  await page.getByLabel('Hours less per day').fill('4');
  await expect(page.getByText(/Hours saved must/)).toBeVisible();
  await expect(page.getByText('₱900.00', { exact: true })).toBeVisible();
  await expect(page.getByText('₱600.00', { exact: true })).toHaveCount(0);
});

test('finds the calculator from a local search and on a narrow screen', async ({
  page,
}) => {
  await page.goto('/search?q=kuryente', { waitUntil: 'domcontentloaded' });
  await page
    .getByRole('link', { name: /Electricity bill estimator/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/data\/electricity$/);
  await page.setViewportSize({ width: 320, height: 680 });
  await expect(
    page.getByRole('heading', { name: 'Electricity bill estimator' })
  ).toBeVisible();
  await page.getByLabel('Rate source').selectOption('custom');
  await expect(page.getByLabel('Your rate')).toBeVisible();
  expect(
    await page.locator('html').evaluate(el => el.scrollWidth <= el.clientWidth)
  ).toBe(true);
});

test('opens the estimator from Services and links to the official rates', async ({
  page,
}) => {
  await page.goto('/services', { waitUntil: 'load' });
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
  if (await page.evaluate(() => matchMedia('(width < 80rem)').matches))
    await page.getByRole('button', { name: 'Open menu' }).click();
  await page
    .getByRole('button', { name: 'Services', exact: true })
    .press('Enter');
  await page
    .getByRole('link', { name: 'Electricity bill estimator', exact: true })
    .click();
  await expect(
    page.getByRole('link', { name: 'AKELCO power rates' })
  ).toHaveAttribute('href', 'https://www.akelco.com.ph/rates.html');
});
