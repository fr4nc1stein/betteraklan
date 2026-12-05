import { expect, test } from '../test-config';

test('finds the provincial employment guide with its source and checklist', async ({
  page,
}) => {
  await page.goto('/services');
  await page
    .getByRole('searchbox', { name: 'Search services' })
    .fill('Registration of Local and Overseas Applicants');
  await page
    .getByTestId('service-card')
    .filter({ hasText: 'Registration of Local and Overseas Applicants' })
    .click();
  await expect(
    page.getByText(/original copy of signed application letter/i)
  ).toBeVisible();
  await expect(page.getByText('42 Minutes', { exact: true })).toBeVisible();
  await expect(page.getByText('No fee', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('link', { name: /4th Edition.*421–422/ })
  ).toHaveAttribute('href', /1KVbRhrNpCuZWBIdN-m-uWc3hFnzLqgyl/);
});

test('keeps staff procedures out of public results and supports a shareable office filter', async ({
  page,
}) => {
  const payroll = 'Auditing/Review of Regular Payroll';
  await page.goto('/services');
  const search = page.getByRole('searchbox', { name: 'Search services' });
  await search.fill(payroll);
  await expect(
    page.getByRole('heading', { name: /0 services for/ })
  ).toBeVisible();
  await page
    .getByRole('link', { name: 'Browse the 2026 Aklan Citizen’s Charter' })
    .click();
  await expect(
    page.getByRole('heading', { name: '409 services', exact: true })
  ).toBeVisible();
  await page.getByLabel('Audience').selectOption('internal');
  await search.fill(payroll);
  await page.getByTestId('service-card').filter({ hasText: payroll }).click();
  await expect(
    page.getByText('Internal service', { exact: true }).first()
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: /4th Edition.*467–469/ })
  ).toBeVisible();
  await page.goto('/services?source=aklan-2026&audience=all');
  await page
    .getByLabel('Office or facility')
    .selectOption({ label: 'Buruanga Municipal Hospital' });
  await search.fill('Emergency Department Services');
  await expect(page.getByTestId('service-card')).toHaveCount(1);
  await expect(page).toHaveURL(/search=Emergency/);
  await page.reload();
  await page
    .getByRole('link', {
      name: /Emergency Department Services.*Buruanga Municipal Hospital/i,
    })
    .click();
  await expect(
    page.getByRole('link', { name: /4th Edition.*116–117/ })
  ).toBeVisible();
});

test('keeps variable charges and unconfirmed amounts distinct from free services', async ({
  page,
}) => {
  await page.goto(
    '/services/aklan-2026-p738-payment-of-online-transaction-for-terminal-pass'
  );
  await expect(
    page.getByText(/P 150\.00.*Additional Transaction Fee/)
  ).toBeVisible();
  await expect(
    page.getByText('The Charter checklist lists no documents.')
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: /4th Edition.*738–739/ })
  ).toBeVisible();
  await page.goto('/services/aklan-2026-p759-educational-assistance');
  await expect(
    page.getByText(/That page describes venue rental/)
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: /4th Edition.*p\. 16$/ })
  ).toBeVisible();
  await expect(page.getByText('No fee', { exact: true })).toHaveCount(0);
});

test('searches across the site and opens a department’s public services', async ({
  page,
}) => {
  await page.goto('/search?q=Registration+of+Local+and+Overseas+Applicants');
  await page
    .getByRole('link', {
      name: /Registration of Local and Overseas Applicants Office/,
    })
    .click();
  await page
    .locator(
      'a[href="/government/departments/office-of-the-provincial-public-employment-service"]'
    )
    .click();
  await expect(
    page.getByRole('link', {
      name: /Registration of Local and Overseas Applicants/,
    })
  ).toBeVisible();
  await page.goto('/search?q=Auditing%2FReview+of+Regular+Payroll');
  await expect(page.getByText(/No results for.*Regular Payroll/)).toBeVisible();
});

test('separates facilities and checks the available service times', async ({
  page,
}) => {
  await page.goto('/services?source=aklan-2026&search=Philhealth+Services');
  await expect(
    page.getByRole('heading', { name: /^Philhealth Services$/i })
  ).toHaveCount(7);
  await page
    .getByRole('link', {
      name: /Philhealth Services Buruanga Municipal Hospital/i,
    })
    .click();
  await expect(
    page.getByRole('link', { name: /4th Edition.*134–135/ })
  ).toBeVisible();
  await page.goto('/services/aklan-2026-p367-use-of-ambulance');
  await expect(page.getByText('Time by step')).toBeVisible();
  await expect(page.getByText('40 minutes', { exact: true })).toBeVisible();
  await expect(page.getByText(/gives no total/)).toBeVisible();
  await page.goto('/services/aklan-2026-p227-ct-scan-services');
  await expect(page.getByTestId('requirement-card')).toHaveCount(1);
  await expect(page.getByTestId('requirement-card')).toContainText(
    'Request Slip'
  );
});

test('long service titles fit narrow phones without horizontal scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto(
    '/services/aklan-2026-p449-veterinary-treatment-prophylaxis-medication-and-other-vaccination-services'
  );
  await expect(
    page.getByRole('heading', { level: 1, name: /Veterinary Treatment/ })
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(320);
});
