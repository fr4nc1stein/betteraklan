/**
 * Every public page that should be in the sitemap and pre-rendered.
 * Built from the same data the site renders, so new towns, offices and
 * services are picked up automatically.
 *
 * Run through tsx with tsconfig.app.json so the "@/…" imports resolve.
 */
import { profileReviewed } from '@/data/about/aklanProfile';
import airports from '@/data/airports.json';
import { config } from '@/lib/lguConfig';
import { offices, towns } from '@/pages/government/lib/directory';
import { getServiceEntries } from '@/pages/services/serviceModel';

export interface SiteRoute {
  path: string;
  /** ISO date the content last changed, when we actually know it */
  lastmod?: string;
}

const STATIC_PATHS = [
  '/',
  '/about-aklan',
  '/services',
  '/government/elected-officials',
  '/government/departments',
  '/government/municipalities',
  '/join-us',
  '/about',
  '/contact',
  '/contribute',
  '/ideas',
  '/accessibility',
  '/terms-of-service',
  '/sitemap',
  '/data/weather',
  '/data/forex',
];

export function getSiteRoutes(): SiteRoute[] {
  const f = config.features;
  const paths = new Set<string>(STATIC_PATHS);

  for (const t of towns) paths.add(`/government/municipalities/${t.slug}`);
  for (const o of offices) paths.add(`/government/departments/${o.slug}`);
  for (const s of getServiceEntries()) paths.add(`/services/${s.slug}`);

  if (f.tourism) {
    paths.add('/tourism');
    paths.add('/tourism/explore');
    paths.add('/tourism/accommodations/boracay');
    paths.add('/tourism/accommodations/mainland');
    for (const t of towns) paths.add(`/tourism/${t.slug}`);
  }
  if (f.tourism && f.airports) {
    paths.add('/tourism/getting-here');
    for (const a of airports as { slug: string }[]) {
      paths.add(`/tourism/getting-here/${a.slug}`);
    }
  }
  if (f.statistics) {
    paths.add('/statistics');
    paths.add('/statistics/competitiveness');
    paths.add('/statistics/provincial-income');
  }
  if (f.transparency) {
    paths.add('/transparency');
    paths.add('/transparency/budget');
    paths.add('/transparency/procurement');
    paths.add('/transparency/infrastructure');
  }
  if (f.map) paths.add('/map');

  return [...paths].map(path => ({
    path,
    ...(path === '/about-aklan' ? { lastmod: profileReviewed } : {}),
  }));
}

export const siteOrigin = config.portal.baseUrl.replace(/\/+$/, '');
