/**
 * PR #5: deep links from town, stay and place pages into the Explore map
 * (/tourism/explore?town=…&sel=<record id>).
 *
 * The record ids are built from list indexes (place-<town>-<n>,
 * event-<town>-<n>, stay-<n>) in two places: the data layer and the Explore
 * page. These tests check the two stay in step, i.e. that a link on a page
 * lands on the record that page is talking about.
 */
import { test, expect } from './test-config';

import type { Page } from '@playwright/test';

test.use({
  launchOptions: {
    args: [
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
    ],
  },
});

const TOWNS = [
  'altavas',
  'balete',
  'banga',
  'batan',
  'buruanga',
  'ibajay',
  'kalibo',
  'lezo',
  'libacao',
  'madalag',
  'makato',
  'malay',
  'malinao',
  'nabas',
  'new-washington',
  'numancia',
  'tangalan',
];

const exploreLinks = (page: Page) =>
  page.$$eval('a[href*="/tourism/explore"]', as =>
    as.map(a => a.getAttribute('href') ?? '')
  );

/** Open an Explore link in list view so the selected record is in the DOM. */
async function openSelected(page: Page, href: string) {
  const url = new URL(href, 'http://x');
  url.searchParams.set('view', 'list');
  await page.goto(`${url.pathname}${url.search}`);
  const id = url.searchParams.get('sel')!;
  const card = page.locator(`[data-rec="${id}"]`);
  await expect(card, `record ${id} should exist`).toBeVisible({
    timeout: 15000,
  });
  return card;
}

test.describe('Deep links into the Explore map (PR #5)', () => {
  test('town page "Map" buttons use Explore, not the old /map page', async ({
    page,
  }) => {
    await page.goto('/tourism/kalibo');
    await expect(
      page.locator('a[href*="/tourism/explore"][href*="town=kalibo"]').first()
    ).toBeAttached();
    await expect(page.locator('a[href^="/map?town"]')).toHaveCount(0);
    const hrefs = await exploreLinks(page);
    expect(hrefs).toContain('/tourism/explore?town=kalibo&view=map');
  });

  test('"See Kalibo on the map" opens Explore filtered to Kalibo', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'the hero Map button is hidden on phones');
    await page.goto('/tourism/kalibo');
    await page.getByRole('link', { name: /See Kalibo on the map/i }).click();
    await expect(page).toHaveURL(/\/tourism\/explore\?.*town=kalibo/);
    await expect(page.locator('h1')).toHaveText('Explore Aklan');
  });

  test('every town page links its places and festivals to records that exist', async ({
    page,
  }) => {
    test.setTimeout(240_000);
    const failures: string[] = [];
    let checked = 0;

    for (const town of TOWNS) {
      await page.goto(`/tourism/${town}`);
      await expect(page.locator('h1')).toBeVisible();
      const links = (await exploreLinks(page)).filter(h => /sel=/.test(h));
      // one place and one festival per town is enough to catch an id drift
      const picks = [
        links.find(h => /sel=place-/.test(h)),
        links.find(h => /sel=event-/.test(h)),
      ].filter((h): h is string => !!h);

      for (const href of picks) {
        const sel = new URL(href, 'http://x').searchParams.get('sel')!;
        // the id must belong to the town the page is about
        if (!sel.includes(`-${town}-`))
          failures.push(`${town}: ${sel} is not this town's id`);
        const url = new URL(href, 'http://x');
        url.searchParams.set('view', 'list');
        await page.goto(`${url.pathname}${url.search}`);
        const found = await page
          .locator(`[data-rec="${sel}"]`)
          .waitFor({ state: 'visible', timeout: 10_000 })
          .then(() => true)
          .catch(() => false);
        checked++;
        if (!found) failures.push(`${town}: ${sel} not found on Explore`);
      }
    }
    expect(checked).toBeGreaterThan(20);
    expect(failures).toEqual([]);
  });

  test('a festival card\'s "See on map" opens that festival', async ({
    page,
  }) => {
    await page.goto('/tourism/kalibo');
    const card = page
      .locator('article')
      .filter({ has: page.locator('a[href*="sel=event-kalibo"]') })
      .filter({ hasText: /Ati-Atihan/i })
      .first();
    await expect(card).toBeVisible();
    const href = await card
      .locator('a[href*="sel=event-kalibo"]')
      .first()
      .getAttribute('href');
    expect(href).toMatch(/sel=event-kalibo-\d+/);

    const rec = await openSelected(page, href!);
    await expect(rec).toContainText(/Ati-Atihan/i);
    await expect(
      rec.locator('button[aria-pressed="true"]').first()
    ).toBeVisible();
  });

  test('a spot\'s "See on map" opens the same place', async ({ page }) => {
    await page.goto('/tourism/kalibo');
    // each spot section carries its own anchor id (#spot-<slug>)
    const row = page.locator('#spot-bakhawan-eco-park');
    await expect(row).toBeAttached();
    const link = row
      .locator('a[href*="/tourism/explore"][href*="sel=place-"]')
      .first();
    const href = await link.getAttribute('href');
    expect(href).toMatch(/sel=place-kalibo-\d+/);

    const rec = await openSelected(page, href!);
    await expect(rec).toContainText(/Bakhawan/i);
  });

  test('place cards on the Tourism page open the place they show', async ({
    page,
  }) => {
    await page.goto('/tourism');
    await expect(
      page.locator('a[href*="/tourism/explore"][href*="sel=place-"]').first()
    ).toBeAttached({ timeout: 15000 });
    const cards = page.locator('article').filter({
      has: page.locator('a[href*="/tourism/explore"][href*="sel=place-"]'),
    });
    const n = Math.min(await cards.count(), 4);
    expect(n).toBeGreaterThan(0);

    // A card can stand for a place that lives inside a bigger spot (e.g. Puka
    // Shell Beach is part of "Boracay Island"). Its map link must land on the
    // same record its own "details" link points at, so accept the card title
    // or the words of its details anchor (#spot-boracay-island).
    const pairs: { title: string; href: string; anchor: string }[] = [];
    for (let i = 0; i < n; i++) {
      const c = cards.nth(i);
      const title = (await c.locator('h2, h3').first().innerText()).trim();
      const href = (await c
        .locator('a[href*="sel=place-"]')
        .first()
        .getAttribute('href'))!;
      const details =
        (await c
          .locator('a[href^="/tourism/"][href*="#"]')
          .first()
          .getAttribute('href')) ?? '';
      const anchor = details
        .split('#')[1]
        ?.replace(/^spot-/, '')
        .replace(/-/g, ' ');
      pairs.push({ title, href, anchor: anchor ?? '' });
    }
    for (const { title, href, anchor } of pairs) {
      const rec = await openSelected(page, href);
      const words = [title.split(/[\s,(]/)[0].replace(/[^\w]/g, ''), anchor]
        .filter(Boolean)
        .map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      await expect(rec, `"${title}" → ${href}`).toContainText(
        new RegExp(words.join('|'), 'i')
      );
    }
  });

  test('stays link to the matching accommodation on the Explore map', async ({
    page,
  }) => {
    await page.goto('/tourism/accommodations/mainland');
    const row = page
      .locator('article, li')
      .filter({ has: page.locator('a[href*="layer=stay"][href*="sel=stay-"]') })
      .first();
    await expect(row).toBeVisible();
    const name = (await row.locator('h2, h3, h4').first().innerText()).trim();
    const link = row
      .locator('a[href*="layer=stay"][href*="sel=stay-"]')
      .first();
    await expect(link).toHaveAttribute(
      'aria-label',
      new RegExp(`Plan a trip with .+ on the Explore map`)
    );
    const href = (await link.getAttribute('href'))!;

    const rec = await openSelected(page, href);
    const first = name.split(/[\s,(]/)[0].replace(/[^\w]/g, '');
    await expect(rec, `stay "${name}" → ${href}`).toContainText(
      new RegExp(first, 'i')
    );
  });

  test('a stale or unknown ?sel= does not break the Explore page', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(
      '/tourism/explore?town=kalibo&sel=place-kalibo-9999&view=list'
    );
    await expect(page.locator('h1')).toHaveText('Explore Aklan');
    await expect(page.locator('[data-rec]').first()).toBeVisible();
    expect(errors).toEqual([]);
  });
});
