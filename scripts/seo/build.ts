/**
 * Post-build SEO step (runs after `vite build`):
 *
 * 1. Writes dist/sitemap.xml and dist/llms.txt from the site's real pages
 *    (scripts/seo/routes.ts).
 * 2. Pre-renders every page to static HTML (dist/<path>.html, dist/index.html
 *    for "/") with headless Chrome, so search engines and link previews get
 *    the real title, description, structured data and text without running
 *    JavaScript. Cloudflare Pages serves /tourism/malay from
 *    dist/tourism/malay.html.
 *
 * Pre-rendering needs Chrome (preinstalled on GitHub's ubuntu runners) or
 * Playwright's Chromium. Without a browser it prints a warning and the build
 * still succeeds with the plain single-page app; set PRERENDER_STRICT=1 to
 * make that an error instead (CI).
 *
 *   npx tsx --tsconfig tsconfig.app.json scripts/seo/build.ts
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import type { Browser, BrowserContext } from '@playwright/test';
import { preview } from 'vite';

import { config } from '@/lib/lguConfig';

import { getSiteRoutes, siteOrigin } from './routes';

const DIST = join(process.cwd(), 'dist');
const PORT = Number(process.env.PRERENDER_PORT ?? 4319);
const CONCURRENCY = Number(process.env.PRERENDER_CONCURRENCY ?? 4);
const STRICT = process.env.PRERENDER_STRICT === '1';

const routes = getSiteRoutes();

/* -------------------------------------------------------------------------- */
/* 1. Sitemap                                                                 */
/* -------------------------------------------------------------------------- */

function writeSitemap() {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const urls = routes
    .map(r => {
      const loc = `${siteOrigin}${r.path === '/' ? '/' : r.path}`;
      const lastmod = r.lastmod ? `\n    <lastmod>${r.lastmod}</lastmod>` : '';
      return `  <url>\n    <loc>${esc(loc)}</loc>${lastmod}\n  </url>`;
    })
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  writeFileSync(join(DIST, 'sitemap.xml'), xml);
  console.log(`[seo] sitemap.xml: ${routes.length} URLs`);
}

/** Plain-text guide for AI search tools (https://llmstxt.org). */
function writeLlmsTxt() {
  const link = (path: string, label: string, note: string) =>
    `- [${label}](${siteOrigin}${path}): ${note}`;
  const has = (p: string) => routes.some(r => r.path === p);
  const lines = [
    `# ${config.portal.name}`,
    '',
    `> Volunteer-run community portal for the ${config.lgu.fullName}, Philippines: government services explained step by step, the 17 municipalities, tourism, the provincial budget and public data. Not an official government website; the official site is ${config.lgu.officialWebsite}.`,
    '',
    '## Key pages',
    link(
      '/about-aklan',
      'About Aklan',
      'province profile: history, geography, population, the 17 towns and 327 barangays, government, economy, culture, with sources'
    ),
    link(
      '/services',
      'Government services',
      'requirements, steps, fees and offices for permits, certificates and assistance'
    ),
    link(
      '/government/municipalities',
      'Municipalities',
      'mayors, town hall numbers and population for all 17 towns'
    ),
    link(
      '/government/elected-officials',
      'Elected officials',
      'Governor, Vice Governor, representatives and Provincial Board'
    ),
    link(
      '/government/departments',
      'Provincial offices',
      'directory of provincial government offices'
    ),
    ...(has('/tourism')
      ? [
          link(
            '/tourism',
            'Tourism',
            'Boracay, festivals, places to visit in every town'
          ),
        ]
      : []),
    ...(has('/tourism/accommodations/boracay')
      ? [
          link(
            '/tourism/accommodations/boracay',
            'Where to stay',
            'DOT-listed accommodation on Boracay and mainland Aklan'
          ),
        ]
      : []),
    ...(has('/tourism/getting-here')
      ? [
          link(
            '/tourism/getting-here',
            'Getting here',
            'flights at Kalibo (KLO) and Caticlan (MPH) and transfers to Boracay'
          ),
        ]
      : []),
    ...(has('/statistics')
      ? [
          link(
            '/statistics',
            'Population statistics',
            'PSA census figures for Aklan and each town'
          ),
        ]
      : []),
    ...(has('/transparency')
      ? [
          link(
            '/transparency',
            'Open government',
            'provincial budget, procurement and infrastructure projects'
          ),
        ]
      : []),
    '',
    '## Towns',
    ...routes
      .filter(r => r.path.startsWith('/government/municipalities/'))
      .map(r => `- ${siteOrigin}${r.path}`),
    '',
    '## Optional',
    `- [Sitemap](${siteOrigin}/sitemap.xml): every page on the site`,
    '',
  ];
  writeFileSync(join(DIST, 'llms.txt'), lines.join('\n'));
  console.log('[seo] llms.txt written');
}

/* -------------------------------------------------------------------------- */
/* 2. Pre-render                                                              */
/* -------------------------------------------------------------------------- */

async function launchBrowser(): Promise<Browser | null> {
  const { chromium } = await import('@playwright/test');
  for (const opts of [{ channel: 'chrome' }, {}] as const) {
    try {
      return await chromium.launch(opts);
    } catch {
      /* try the next option */
    }
  }
  return null;
}

const outFile = (path: string) =>
  path === '/' ? join(DIST, 'index.html') : join(DIST, `${path.slice(1)}.html`);

async function renderRoute(
  ctx: BrowserContext,
  base: string,
  path: string
): Promise<string> {
  const page = await ctx.newPage();
  try {
    await page.goto(base + path, { waitUntil: 'domcontentloaded' });
    // Wait for the routed page (its <main>), not the "Loading…" fallback
    await page.waitForFunction(
      () =>
        document.querySelector('#root main') &&
        !document.querySelector('[data-page-loader]'),
      undefined,
      { timeout: 20_000 }
    );
    await page
      .waitForLoadState('networkidle', { timeout: 8_000 })
      .catch(() => {});
    await page.waitForTimeout(300);

    return await page.evaluate(p => {
      document.getElementById('root')?.setAttribute('data-prerendered', p);
      // Drop the default description etc. if the page set its own
      for (const sel of [
        'meta[name="description"]',
        'meta[property="og:type"]',
      ]) {
        const tags = document.head.querySelectorAll(sel);
        tags.forEach((t, i) => i < tags.length - 1 && t.remove());
      }
      return '<!doctype html>\n' + document.documentElement.outerHTML;
    }, path);
  } finally {
    await page.close();
  }
}

async function prerender() {
  const template = readFileSync(join(DIST, 'index.html'), 'utf8');
  const browser = await launchBrowser();
  if (!browser) {
    const msg =
      '[seo] No Chrome/Chromium found: skipping pre-render (pages stay client-rendered). Install Chrome or run `npx playwright install chromium`.';
    if (STRICT) throw new Error(msg);
    console.warn(msg);
    return;
  }

  const server = await preview({
    preview: { host: '127.0.0.1', port: PORT, strictPort: true, open: false },
    logLevel: 'warn',
  });
  const base = `http://127.0.0.1:${PORT}`;

  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    userAgent: 'BetterAklanPrerender/1.0 (+https://betteraklan.org)',
  });
  // Live data (/api), map tiles, images and fonts aren't needed in the HTML
  await ctx.route('**/*', route => {
    const req = route.request();
    const type = req.resourceType();
    const url = req.url();
    if (
      url.includes('/api/') ||
      ['image', 'font', 'media'].includes(type) ||
      !url.startsWith(base)
    ) {
      return route.abort();
    }
    return route.continue();
  });

  const results = new Map<string, string>();
  const failed: string[] = [];
  const queue = [...routes.map(r => r.path)];
  const started = Date.now();

  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      for (let path = queue.shift(); path; path = queue.shift()) {
        try {
          results.set(path, await renderRoute(ctx, base, path));
          const done = results.size + failed.length;
          if (done % 25 === 0) {
            console.log(`[seo] ${done}/${routes.length} pages…`);
          }
        } catch {
          failed.push(path);
        }
      }
    })
  );

  // A busy machine can time a page out; give each failure one quiet retry
  for (const path of failed.splice(0)) {
    try {
      results.set(path, await renderRoute(ctx, base, path));
      console.log(`[seo] ${path} rendered on retry`);
    } catch (err) {
      failed.push(path);
      console.warn(
        `[seo] could not pre-render ${path}: ${(err as Error).message.split('\n')[0]}`
      );
    }
  }

  await ctx.close();
  await browser.close();

  for (const [path, html] of results) {
    const file = outFile(path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, html);
  }
  if (!results.has('/')) writeFileSync(outFile('/'), template);

  // Don't let a lingering keep-alive connection hold the build open
  await Promise.race([
    server.close(),
    new Promise(resolve => setTimeout(resolve, 3000)),
  ]);

  const secs = ((Date.now() - started) / 1000).toFixed(0);
  console.log(
    `[seo] pre-rendered ${results.size}/${routes.length} pages in ${secs}s` +
      (failed.length ? ` (failed: ${failed.join(', ')})` : '')
  );
  if (STRICT && failed.length) {
    throw new Error(`[seo] ${failed.length} page(s) failed to pre-render`);
  }
}

async function main() {
  if (!existsSync(join(DIST, 'index.html'))) {
    throw new Error('[seo] dist/index.html not found: run `vite build` first');
  }
  writeSitemap();
  writeLlmsTxt();
  await prerender();
}

main()
  .then(() => process.exit(0))
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
