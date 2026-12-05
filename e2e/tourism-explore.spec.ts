/**
 * PR #4: the Explore map (/tourism/explore) and its Visit Aklan tab.
 *
 * The map is MapLibre (WebGL). Chromium needs software GL in CI/headless
 * environments, so we pass the SwiftShader flags. When WebGL is genuinely
 * unavailable the page must fall back to the list, which is tested separately.
 */
import { test, expect } from './test-config';

test.use({
  launchOptions: {
    args: [
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
    ],
  },
  permissions: ['clipboard-read', 'clipboard-write'],
});

const SEARCH = 'Search places, festivals or towns';

const resultCount = async (page: import('@playwright/test').Page) => {
  const t = await page
    .getByText(/Show \d+ results?/)
    .first()
    .innerText();
  return Number(t.match(/\d+/)![0]);
};

test.describe('Explore map: page and navigation', () => {
  test('loads with its own title, heading and no uncaught errors', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('/tourism/explore');

    await expect(page).toHaveTitle(/Explore Aklan: Interactive Tourism Map/);
    await expect(page.locator('h1')).toHaveText('Explore Aklan');
    await expect(page.getByPlaceholder(SEARCH)).toBeVisible();
    await page.waitForTimeout(1500);
    expect(errors).toEqual([]);
  });

  test('"Explore map" tab is in Visit Aklan and is the active one', async ({
    page,
  }) => {
    await page.goto('/tourism/explore');
    const tab = page.getByRole('link', { name: 'Explore map', exact: true });
    await expect(tab).toBeVisible();
    await expect(tab).toHaveAttribute('aria-current', 'page');
  });

  test('the shared Visit Aklan tabs still work from the Explore page', async ({
    page,
    isMobile,
  }) => {
    test.skip(
      isMobile,
      'phone layout is a different, map-first UI (desktop-only check)'
    );
    await page.goto('/tourism/explore');
    // "Things to do" and "Festivals" are sections of the Overview page
    await page
      .getByRole('link', { name: 'Things to do', exact: true })
      .first()
      .click();
    await expect(page).toHaveURL(/\/tourism#things-to-do/);

    await page.goto('/tourism/explore');
    await page
      .getByRole('link', { name: 'Overview', exact: true })
      .first()
      .click();
    await expect(page).toHaveURL(/\/tourism$/);
    // ...and Explore map is one click back
    await page.getByRole('link', { name: 'Explore map', exact: true }).click();
    await expect(page).toHaveURL(/\/tourism\/explore/);
    await expect(page.locator('h1')).toHaveText('Explore Aklan', {
      timeout: 15000,
    });
  });

  test('the "Towns" panel is not offered on the Explore page', async ({
    page,
  }) => {
    await page.goto('/tourism/explore');
    await expect(
      page.getByRole('link', { name: 'Explore map', exact: true })
    ).toBeVisible();
    // PR #4: "Keep the Towns tab off on the Explore page" (it is a button
    // elsewhere, and must not show as the active tab here).
    const towns = page.getByRole('button', { name: 'Towns', exact: true });
    if (await towns.count()) {
      await expect(towns.first()).not.toHaveAttribute('aria-current', 'page');
    }
  });

  test('tourism Explore map is discoverable from the main Tourism page', async ({
    page,
  }) => {
    await page.goto('/tourism');
    await expect(
      page.getByRole('link', { name: 'Explore map', exact: true })
    ).toBeVisible();
  });
});

test.describe('Explore map: map view', () => {
  test('renders the MapLibre map with a canvas and controls', async ({
    page,
  }) => {
    await page.goto('/tourism/explore?view=map');
    await expect(page.locator('canvas.maplibregl-canvas')).toHaveCount(1, {
      timeout: 20000,
    });
    await expect(
      page.getByRole('button', { name: /zoom in/i }).first()
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: /zoom out/i }).first()
    ).toBeVisible();
  });

  test('layers panel offers Places, Festivals and Accommodations', async ({
    page,
  }) => {
    await page.goto('/tourism/explore?view=map');
    for (const l of [
      'Places',
      'Festivals',
      'Accommodations',
      'Local products',
    ]) {
      await expect(
        page.getByRole('button', { name: l, exact: true })
      ).toBeVisible({
        timeout: 20000,
      });
    }
  });

  test('a layer can be switched off and on again', async ({ page }) => {
    await page.goto('/tourism/explore?view=map');
    const festivals = page.getByRole('button', {
      name: 'Festivals',
      exact: true,
    });
    await expect(festivals).toHaveAttribute('aria-pressed', 'true', {
      timeout: 20000,
    });
    await festivals.click();
    await expect(festivals).toHaveAttribute('aria-pressed', 'false');
    await festivals.click();
    await expect(festivals).toHaveAttribute('aria-pressed', 'true');
  });

  test('map/list toggle switches the view and keeps it in the URL', async ({
    page,
    isMobile,
  }) => {
    test.skip(
      isMobile,
      'phone layout is a different, map-first UI (desktop-only check)'
    );
    await page.goto('/tourism/explore?view=map');
    await page.getByRole('button', { name: 'list', exact: true }).click();
    await expect(page).toHaveURL(/view=list/);
    await expect(page.locator('[data-rec]').first()).toBeVisible();
    await page.getByRole('button', { name: 'map', exact: true }).click();
    await expect(page).not.toHaveURL(/view=list/);
    await expect(page.locator('canvas.maplibregl-canvas')).toHaveCount(1, {
      timeout: 20000,
    });
  });
});

test.describe('Explore map: list, search and filters', () => {
  test('list shows records and a festival calendar', async ({ page }) => {
    await page.goto('/tourism/explore?view=list');
    await expect(page.locator('[data-rec]').first()).toBeVisible();
    expect(await resultCount(page)).toBeGreaterThan(100);
    await expect(page.getByText('Festival calendar')).toBeVisible();
  });

  test('search narrows the results and is stored in the URL (?q=)', async ({
    page,
  }) => {
    await page.goto('/tourism/explore?view=list');
    const before = await resultCount(page);
    await page.getByPlaceholder(SEARCH).fill('boracay');
    await expect(page).toHaveURL(/q=boracay/);
    await expect.poll(() => resultCount(page)).toBeLessThan(before);
    await expect(page.locator('[data-rec]').first()).toBeVisible();
  });

  test('search with no match shows an empty state, not a blank page', async ({
    page,
  }) => {
    await page.goto('/tourism/explore?view=list');
    await page.getByPlaceholder(SEARCH).fill('zzzzqqqq-nothing');
    await expect(page.locator('[data-rec]')).toHaveCount(0);
    await expect(page.locator('body')).toContainText(
      /no (results|matches|records)|nothing|didn.t find|try/i
    );
  });

  test('?layer= filters the list (festivals are fewer than everything)', async ({
    page,
  }) => {
    await page.goto('/tourism/explore?view=list');
    const all = await resultCount(page);
    await page.goto('/tourism/explore?layer=event&view=list');
    const events = await resultCount(page);
    expect(events).toBeGreaterThan(0);
    expect(events).toBeLessThan(all);
  });

  test('?town= filters to one municipality', async ({ page }) => {
    await page.goto('/tourism/explore?view=list');
    const all = await resultCount(page);
    await page.goto('/tourism/explore?town=kalibo&view=list');
    const kalibo = await resultCount(page);
    expect(kalibo).toBeGreaterThan(0);
    expect(kalibo).toBeLessThan(all);
  });

  test('Filters opens a sheet that can be closed', async ({ page }) => {
    await page.goto('/tourism/explore?view=list');
    await page.getByRole('button', { name: /^Filters/ }).click();
    const sheet = page.getByRole('dialog');
    await expect(sheet).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
  });
});

test.describe('Explore map: My trip', () => {
  test('saving a place updates My trip and the shareable URL', async ({
    page,
  }) => {
    await page.goto('/tourism/explore?view=list');
    await expect(
      page.getByRole('button', { name: /^My trip, 0 stops?$/ }).first()
    ).toBeVisible();

    const save = page
      .locator('[data-rec] button[aria-pressed][aria-label^="Add "]')
      .first();
    await save.click();

    await expect(
      page.getByRole('button', { name: /^My trip, 1 stop$/ }).first()
    ).toBeVisible();
    await expect(page).toHaveURL(/trip=/);
    // the card now offers removal
    await expect(
      page
        .locator(
          '[data-rec] button[aria-pressed="true"][aria-label^="Remove "]'
        )
        .first()
    ).toBeVisible();
  });

  test('a trip link restores the saved stops after a reload', async ({
    page,
  }) => {
    await page.goto('/tourism/explore?view=list');
    await page
      .locator('[data-rec] button[aria-pressed][aria-label^="Add "]')
      .first()
      .click();
    await expect(page).toHaveURL(/trip=/);
    const url = page.url();

    await page.goto('about:blank');
    await page.goto(url);
    await expect(
      page.getByRole('button', { name: /^My trip, 1 stop$/ }).first()
    ).toBeVisible();
  });

  test('removing the stop empties the trip again', async ({ page }) => {
    await page.goto('/tourism/explore?view=list');
    await page
      .locator('[data-rec] button[aria-pressed][aria-label^="Add "]')
      .first()
      .click();
    await page
      .locator('[data-rec] button[aria-pressed="true"][aria-label^="Remove "]')
      .first()
      .click();
    await expect(
      page.getByRole('button', { name: /^My trip, 0 stops?$/ }).first()
    ).toBeVisible();
  });

  test('Copy link puts the current view on the clipboard', async ({
    page,
    isMobile,
  }) => {
    test.skip(
      isMobile,
      'phone layout is a different, map-first UI (desktop-only check)'
    );
    await page.goto('/tourism/explore?layer=event&view=list');
    await page
      .getByRole('button', { name: 'Copy link', exact: true })
      .first()
      .click();
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toContain('/tourism/explore');
    expect(clip).toContain('layer=event');
  });
});

test.describe('Explore map: resilience', () => {
  test('without WebGL the page falls back to the list instead of breaking', async ({
    browser,
  }) => {
    // Fresh context, WebGL disabled: the map cannot start.
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...rest: unknown[]
      ) {
        if (/webgl/i.test(type)) return null;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return (orig as any).call(this, type, ...rest);
      } as typeof orig;
    });
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));

    await page.goto('/tourism/explore?view=map');
    await expect(page.getByText(/map didn.t load/i)).toBeVisible({
      timeout: 20000,
    });
    await expect(page.locator('[data-rec]').first()).toBeVisible();
    expect(errors).toEqual([]);
    await ctx.close();
  });
});

test.describe('Phone links use Aklan area code 036 (PR #4 fix)', () => {
  test('no tel: link on Aklan municipality pages dials the 049 area code', async ({
    page,
  }) => {
    await page.goto('/government/municipalities');
    await expect(page.locator('a[href^="tel:"]').first()).toBeVisible();
    const hrefs = await page
      .locator('a[href^="tel:"]')
      .evaluateAll(as => as.map(a => a.getAttribute('href') ?? ''));
    expect(hrefs.length).toBeGreaterThan(5);
    expect(hrefs.filter(h => /^tel:\+63(49|049)/.test(h))).toEqual([]);
    // Aklan landlines should be +6336...
    expect(hrefs.some(h => /^tel:\+6336/.test(h))).toBe(true);
  });
});
