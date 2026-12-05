/**
 * PR #2: About page rebuild, About Aklan profile, loading UI (progress bar,
 * skeletons), homepage weight, and the head tags added to index.html.
 */
import { test, expect } from './test-config';

test.describe('About BetterAklan (/about)', () => {
  test('renders the rebuilt page', async ({ page }) => {
    await page.goto('/about');
    await expect(page.locator('h1')).toHaveText('About BetterAklan');
    await expect(
      page.getByRole('heading', { name: 'Our goals' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: /Open by default/i })
    ).toBeVisible();
  });
});

test.describe('About Aklan (/about-aklan)', () => {
  test('shows the province profile with facts', async ({ page }) => {
    await page.goto('/about-aklan');
    await expect(page.locator('h1')).toHaveText('About Aklan');

    for (const h of [
      'Aklan at a glance',
      'History',
      'Geography and climate',
      'People and language',
      'The 17 towns of Aklan',
      'Government',
      'Economy',
      'Culture and festivals',
    ]) {
      await expect(
        page.getByRole('heading', { name: h, exact: true })
      ).toBeVisible();
    }

    const body = page.locator('body');
    await expect(body).toContainText('634,422'); // 2024 census population
    await expect(body).toContainText('327'); // barangays
    await expect(body).toContainText('Kalibo');
  });

  test('is reachable from the site (footer/nav) and sets its title', async ({
    page,
  }) => {
    await page.goto('/about-aklan');
    await expect(page).toHaveTitle(/About Aklan Province/, { timeout: 15000 });
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      /\/about-aklan$/
    );
  });
});

test.describe('Loading UI', () => {
  test('route fallback shows a skeleton and an accessible status', async ({
    page,
  }) => {
    // Hold back the lazy chunk of a page so the Suspense fallback is visible.
    await page.goto('/');
    await page.route(
      /\/(src|assets)\/.*(about-aklan|AboutAklan|pages\/about-aklan).*\.(tsx?|js)(\?.*)?$/,
      async route => {
        await new Promise(r => setTimeout(r, 1500));
        await route.continue();
      }
    );
    await page.evaluate(() => {
      window.history.pushState({}, '', '/about-aklan');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    const loader = page.locator('[data-page-loader]');
    await expect(loader).toBeVisible({ timeout: 5000 });
    await expect(loader).toHaveAttribute('aria-busy', 'true');
    await expect(loader.getByRole('status')).toHaveCount(1);
    // ...and it goes away once the page arrives
    await expect(page.locator('h1')).toHaveText('About Aklan', {
      timeout: 15000,
    });
    await expect(loader).toHaveCount(0);
  });
});

test.describe('Homepage', () => {
  test('loads without uncaught errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    await page.waitForTimeout(1500);
    expect(errors).toEqual([]);
  });

  test('has branded head tags (icons, manifest, theme colour)', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
      'href',
      '/site.webmanifest'
    );
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
    await expect(page.locator('meta[name="theme-color"]')).toHaveCount(1);
  });

  test('images below the fold are lazy-loaded', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(1000);
    const imgs = await page.locator('img').evaluateAll(els =>
      els.map(e => ({
        loading: e.getAttribute('loading'),
        top: e.getBoundingClientRect().top + window.scrollY,
      }))
    );
    const belowFold = imgs.filter(i => i.top > 1400);
    expect(belowFold.length).toBeGreaterThan(0);
    const eager = belowFold.filter(i => i.loading !== 'lazy');
    expect(
      eager.length,
      `${eager.length}/${belowFold.length} below-fold images are eager`
    ).toBe(0);
  });
});

test.describe('Footer and links', () => {
  test('footer links to About Aklan and the top bar to About', async ({
    page,
    isMobile,
  }) => {
    test.skip(
      isMobile,
      'phone layout is a different, map-first UI (desktop-only check)'
    );
    await page.goto('/');
    await expect(
      page.locator('footer a[href="/about-aklan"]').first()
    ).toBeVisible();
    await expect(page.locator('a[href="/about"]').first()).toBeVisible();
  });
});
