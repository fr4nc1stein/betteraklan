/**
 * PR #2 (SEO): checks the output of `npm run build` (vite build + seo:build).
 *
 * These read the built files in dist/, so they need a build first. They skip
 * themselves when dist/ is missing so `npm run test:e2e` still works on a
 * fresh checkout.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

import { test, expect } from '@playwright/test';

const DIST = join(process.cwd(), 'dist');
const built = existsSync(join(DIST, 'sitemap.xml'));

const read = (p: string) => readFileSync(join(DIST, p), 'utf8');

function htmlFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (['assets', 'photos', 'tourism', 'locales', 'data'].includes(name)) {
        // tourism/ holds both images and pre-rendered pages: only descend there
        if (name !== 'tourism') continue;
      }
      htmlFiles(full, out);
    } else if (name.endsWith('.html')) {
      out.push(relative(DIST, full));
    }
  }
  return out;
}

const meta = (html: string, re: RegExp) => html.match(re)?.[1];

test.describe('SEO build output (dist/)', () => {
  test.skip(!built, 'dist/ not built: run `npm run build` first');

  test('sitemap lists every pre-rendered route once, with absolute URLs', () => {
    const xml = read('sitemap.xml');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);

    expect(locs.length).toBeGreaterThan(100);
    expect(new Set(locs).size).toBe(locs.length); // no duplicates
    for (const loc of locs) {
      expect(loc).toMatch(/^https:\/\/betteraklan\.org(\/|$)/);
    }
    // key pages added by PR #2 and PR #4
    expect(locs).toContain('https://betteraklan.org/about-aklan');
    expect(locs).toContain('https://betteraklan.org/tourism/explore');
    // private/admin routes stay out
    expect(locs.some(l => /\/admin/.test(l))).toBe(false);
  });

  test('robots.txt points at the sitemap and blocks admin and api', () => {
    const robots = read('robots.txt');
    expect(robots).toMatch(/Sitemap: https:\/\/betteraklan\.org\/sitemap\.xml/);
    expect(robots).toMatch(/Disallow: \/admin/);
    expect(robots).toMatch(/Disallow: \/api\//);
  });

  test('llms.txt is generated', () => {
    const txt = read('llms.txt');
    expect(txt.length).toBeGreaterThan(500);
    expect(txt).toMatch(/Aklan/);
  });

  test('every sitemap URL has a pre-rendered HTML file', () => {
    const xml = read('sitemap.xml');
    const paths = [
      ...xml.matchAll(/<loc>https:\/\/betteraklan\.org([^<]*)<\/loc>/g),
    ]
      .map(m => m[1])
      .filter(p => p !== '' && p !== '/');
    const missing = paths.filter(
      p =>
        !existsSync(join(DIST, `${p}.html`)) &&
        !existsSync(join(DIST, p, 'index.html'))
    );
    expect(
      missing,
      `missing pre-rendered pages: ${missing.slice(0, 10)}`
    ).toEqual([]);
  });

  test('every pre-rendered page has a title, description, canonical and og tags', () => {
    const files = htmlFiles(DIST);
    expect(files.length).toBeGreaterThan(100);

    const problems: string[] = [];
    for (const f of files) {
      const html = read(f);
      const title = meta(html, /<title>([^<]+)<\/title>/);
      if (!title) problems.push(`${f}: no <title>`);
      if (!/<meta[^>]*name="description"[^>]*content="[^"]{20,}/.test(html))
        problems.push(`${f}: description missing/short`);
      if (!/<link rel="canonical" href="https:\/\/betteraklan\.org/.test(html))
        problems.push(`${f}: no canonical`);
      if (!/<meta property="og:title"/.test(html))
        problems.push(`${f}: no og:title`);
    }
    expect(problems.slice(0, 15)).toEqual([]);
  });

  test('canonical URL matches the file path', () => {
    const wrong: string[] = [];
    for (const f of htmlFiles(DIST)) {
      if (f === 'index.html') continue;
      const canonical = meta(read(f), /<link rel="canonical" href="([^"]+)"/);
      const expected = `https://betteraklan.org/${f.replace(/\.html$/, '').replace(/\/index$/, '')}`;
      if (canonical && canonical !== expected) wrong.push(`${f}: ${canonical}`);
    }
    expect(wrong.slice(0, 10)).toEqual([]);
  });

  test('page titles are unique', () => {
    const seen = new Map<string, string>();
    const dupes: string[] = [];
    for (const f of htmlFiles(DIST)) {
      const title = meta(read(f), /<title>([^<]+)<\/title>/);
      if (!title) continue;
      if (seen.has(title)) dupes.push(`"${title}": ${seen.get(title)} & ${f}`);
      else seen.set(title, f);
    }
    expect(dupes.slice(0, 10)).toEqual([]);
  });

  test('every pre-rendered page has exactly one h1', () => {
    const bad: string[] = [];
    for (const f of htmlFiles(DIST)) {
      const n = (read(f).match(/<h1[\s>]/g) ?? []).length;
      if (n !== 1) bad.push(`${f}: ${n} h1`);
    }
    // report, but tolerate a few (e.g. data-driven or redirect pages)
    expect(bad.length, bad.slice(0, 10).join('\n')).toBeLessThanOrEqual(5);
  });

  test('About Aklan page: title, canonical and valid JSON-LD', () => {
    const html = read('about-aklan.html');
    expect(html).toMatch(/<title>About Aklan Province/);
    expect(html).toMatch(
      /<link rel="canonical" href="https:\/\/betteraklan\.org\/about-aklan"/
    );
    const blocks = [
      ...html.matchAll(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
      ),
    ];
    expect(blocks.length).toBeGreaterThan(0);
    for (const b of blocks) {
      const json = JSON.parse(b[1]); // throws if invalid
      expect(JSON.stringify(json)).toContain('schema.org');
    }
  });

  test('Explore map page has its own title and canonical', () => {
    const html = read('tourism/explore.html');
    expect(html).toMatch(/<title>Explore Aklan: Interactive Tourism Map/);
    expect(html).toMatch(
      /<link rel="canonical" href="https:\/\/betteraklan\.org\/tourism\/explore"/
    );
  });

  test('web app manifest and icons exist', () => {
    const manifest = JSON.parse(read('site.webmanifest'));
    expect(manifest.name).toBe('BetterAklan');
    expect(manifest.icons.length).toBeGreaterThanOrEqual(3);
    for (const icon of manifest.icons) {
      expect(existsSync(join(DIST, icon.src)), icon.src).toBe(true);
    }
    for (const f of ['favicon.ico', 'apple-touch-icon.png', 'og-image.png']) {
      expect(existsSync(join(DIST, f)), f).toBe(true);
    }
  });

  test('homepage links the manifest, favicon and apple-touch-icon', () => {
    const html = read('index.html');
    expect(html).toMatch(/rel="manifest"/);
    expect(html).toMatch(/rel="(shortcut )?icon"/);
    expect(html).toMatch(/rel="apple-touch-icon"/);
  });
});
