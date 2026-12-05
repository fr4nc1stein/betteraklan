import { expect, test } from '../test-config';

// The directory and Leaflet controls work without third-party tile downloads.
test.beforeEach(async ({ page }) => {
  await page.route('**/*.tile.openstreetmap.org/**', r => r.abort());
});

test('finds a town hall by keyboard, restores its pin and clears hidden selections', async ({
  page,
}) => {
  await page.goto('/map?town=altavas', { waitUntil: 'domcontentloaded' });
  const search = page.getByRole('combobox', {
    name: 'Search a place, office or town',
  });
  await search.fill('Kalibo town hall');
  await expect(
    page.getByRole('option', { name: /Kalibo Municipal Hall/ })
  ).toBeVisible();
  await search.press('Enter');
  await expect(page).toHaveURL(/map\?facility=hall-kalibo$/);
  await page.reload({ waitUntil: 'domcontentloaded' });
  const card = page.getByRole('article');
  await expect(
    card.getByRole('heading', { name: 'Kalibo Municipal Hall' })
  ).toBeVisible();
  await expect(card.getByRole('link', { name: /262-3241/ })).toHaveAttribute(
    'href',
    'tel:+63362623241'
  );
  await expect(card.getByRole('link', { name: 'Directions' })).toHaveAttribute(
    'href',
    /destination=11.708661,122.366893/
  );
  // Reload can restore the document scroll independently of the Leaflet view.
  await expect(page.locator('.ba-selected__label')).toHaveText(
    'Kalibo Municipal Hall'
  );
  await expect
    .poll(() =>
      page.locator('.ba-map').evaluate(map => {
        const bounds = map.getBoundingClientRect();
        const pin = map.querySelector('.ba-selected')?.getBoundingClientRect();
        return (
          !!pin &&
          pin.left >= bounds.left &&
          pin.right <= bounds.right &&
          pin.top >= bounds.top &&
          pin.bottom <= bounds.bottom
        );
      })
    )
    .toBe(true);
  const halls = page.getByRole('switch', { name: 'Show town halls' });
  await expect(halls).toBeChecked();
  await halls.press('Space');
  await expect(card).toHaveCount(0);
  await expect(page).not.toHaveURL(/facility=/);
});

test('opens a hospital from site search with both PhilHealth citations', async ({
  page,
}) => {
  await page.goto('/search?q=DRSTMH', { waitUntil: 'domcontentloaded' });
  await page
    .getByRole('link', { name: /Dr. Rafael S. Tumbokon Memorial Hospital/ })
    .first()
    .click();
  await expect(page).toHaveURL(/map\?facility=drstmh/);
  const card = page.getByRole('article');
  await expect(card.getByRole('link', { name: /268-7062/ })).toHaveAttribute(
    'href',
    'tel:+63362687062,132'
  );
  await expect(
    card.getByRole('link', { name: 'Hospital list #1128' })
  ).toHaveAttribute('href', /HOSP_093026.pdf#page=44$/);
  await expect(
    card.getByRole('link', { name: 'YAKAP list #2362' })
  ).toHaveAttribute('href', /YAKAP.pdf#page=91$/);
  await expect(
    card.getByRole('link', { name: /services and charges/ })
  ).toHaveAttribute(
    'href',
    'https://aklan.gov.ph/drstmh/services-and-charges/'
  );
  await expect(
    page.getByRole('switch', { name: 'Show hospitals & health centres' })
  ).toBeChecked();
});

test('filters all listings without tiles, including places without verified locations', async ({
  page,
}) => {
  await page.goto('/map?facility=unknown', { waitUntil: 'domcontentloaded' });
  await expect(
    page.getByRole('heading', { name: 'Map of Aklan' })
  ).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(0);
  await page.getByText('Browse all town halls and health facilities').click();
  const list = page.getByRole('list', { name: 'Facility directory' });
  await expect(list.getByRole('button')).toHaveCount(51);
  await page
    .getByLabel('Municipality', { exact: true })
    .selectOption('new-washington');
  await page
    .getByLabel('Facility type')
    .selectOption({ label: 'Hospital or infirmary' });
  await expect(page.getByText(/No matching listings/)).toBeVisible();
  await page
    .getByLabel('Facility type')
    .selectOption({ label: 'Health centre' });
  await expect(list.getByRole('button')).toHaveCount(2);
  await list.getByRole('button', { name: /Wellness/ }).click();
  const card = page.getByRole('article');
  await expect(card).toContainText('Cawayan');
  await expect(card).toContainText('Exact location unavailable');
  await expect(card.getByRole('link', { name: 'Directions' })).toHaveCount(0);
  await expect(
    card.getByRole('button', { name: 'Zoom to town' })
  ).toBeVisible();
  await expect(page.locator('.ba-selected')).toHaveCount(0);
  await expect(card).toBeInViewport();
  await list.getByRole('button', { name: /Wellness/ }).click();
  await expect(card).toBeInViewport();
});

test('distinguishes approximate health points and restores a municipality link', async ({
  page,
}) => {
  await page.goto('/map?facility=tangalan-rhu', {
    waitUntil: 'domcontentloaded',
  });
  const card = page.getByRole('article');
  await expect(card).toContainText('Approximate location');
  await expect(card.getByRole('link', { name: 'Directions' })).toHaveCount(0);
  await expect(
    card.getByRole('link', { name: 'YAKAP list #2381' })
  ).toHaveAttribute('href', /YAKAP.pdf#page=92$/);
  await card.getByRole('link', { name: 'Town directory' }).click();
  await page.getByRole('link', { name: 'Find the town hall' }).click();
  await expect(card).toContainText('Tangalan Municipal Hall');
  await expect(page).toHaveURL(/facility=hall-tangalan/);
  await card.getByRole('button', { name: 'Close', exact: true }).click();
  await page.getByRole('link', { name: '/map?town=kalibo' }).click();
  await expect(card.getByRole('heading', { name: 'Kalibo' })).toBeVisible();
});

test('activates map pins and keeps long names within a narrow phone screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/map?facility=diapo', { waitUntil: 'domcontentloaded' });
  const card = page.getByRole('article');
  await expect(
    card.getByRole('heading', { name: /Don Leovigildo/ })
  ).toBeVisible();
  await expect(page.locator('.ba-pin--health')).toHaveCount(30);
  await expect(page.locator('.ba-selected__label')).toBeInViewport({
    ratio: 1,
  });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(360);
  await card.getByRole('button', { name: 'Close', exact: true }).click();
  const marker = page.locator('.leaflet-marker-icon[title*="Don Leovigildo"]');
  await marker.press('Enter');
  await expect(
    card.getByRole('heading', { name: /Don Leovigildo/ })
  ).toBeVisible();
});

test('browses health facilities separately from provincial offices', async ({
  page,
}) => {
  await page.goto('/search', { waitUntil: 'domcontentloaded' });
  await page.getByRole('link', { name: /^Health facilities/ }).click();
  const list = page.getByRole('list', { name: 'Facility directory' });
  await expect(list).toBeInViewport();
  await expect(list.getByRole('button')).toHaveCount(34);
  await expect(
    page.getByRole('switch', { name: 'Show hospitals & health centres' })
  ).toBeChecked();
});
