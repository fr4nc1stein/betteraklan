/**
 * View model for the Services pages (Figma: "Services – All services" and the
 * reusable "Service result" row). Maps the generated Citizen's Charter +
 * community data onto what the redesign shows: one category per service,
 * the office, the legal time limit, how to apply and ONE trust badge.
 * Listings that are the same service for the citizen (e.g. a permit's
 * "simple" and "highly technical" variants) are merged into one entry.
 */
import {
  BanknoteIcon,
  Building2Icon,
  MapPinIcon,
  BriefcaseIcon,
  FileTextIcon,
  GraduationCapIcon,
  HeartPulseIcon,
  LucideIcon,
  ShieldIcon,
  SproutIcon,
  TreesIcon,
  UsersIcon,
  WrenchIcon,
} from 'lucide-react';

import { config } from '@/lib/lguConfig';
import { getMergedServices, isPublicAudience } from '@/lib/services';

import departmentsData from '@/data/directory/departments.json';
import type { Service } from '@/types/servicesTypes';

/* -------------------------------------------------------------------------- */
/* Categories                                                                 */
/* -------------------------------------------------------------------------- */

export interface ServiceCategoryInfo {
  slug: string;
  label: string;
  icon: LucideIcon;
  /** Older slugs still used in the generated data */
  aliases?: string[];
}

/** Same order as the Figma filter list; slugs match the site header/footer. */
export const SERVICE_CATEGORIES: ServiceCategoryInfo[] = [
  {
    slug: 'certificates-vital-records',
    label: 'Certificates & vital records',
    icon: FileTextIcon,
  },
  {
    slug: 'business-trade-investment',
    label: 'Business, trade & investment',
    icon: BriefcaseIcon,
  },
  {
    slug: 'social-services-assistance',
    label: 'Social services & assistance',
    icon: UsersIcon,
    aliases: ['social-services'],
  },
  { slug: 'health-wellness', label: 'Health & wellness', icon: HeartPulseIcon },
  {
    slug: 'taxation-payments',
    label: 'Taxation & payments',
    icon: BanknoteIcon,
  },
  {
    slug: 'agriculture-economic-development',
    label: 'Agriculture & economy',
    icon: SproutIcon,
  },
  {
    slug: 'infrastructure-public-works',
    label: 'Infrastructure & public works',
    icon: WrenchIcon,
  },
  {
    slug: 'education-scholarship',
    label: 'Education & scholarships',
    icon: GraduationCapIcon,
  },
  {
    slug: 'public-safety-security',
    label: 'Public safety & security',
    icon: ShieldIcon,
    aliases: ['public-safety'],
  },
  {
    slug: 'environment-natural-resources',
    label: 'Environment & natural resources',
    icon: TreesIcon,
    aliases: ['environment-waste'],
  },
  {
    slug: 'employment-livelihood',
    label: 'Employment & livelihood',
    icon: BriefcaseIcon,
  },
  {
    slug: 'government-operations',
    label: 'Government operations',
    icon: Building2Icon,
  },
  { slug: 'tourism', label: 'Tourism', icon: MapPinIcon },
];

const OTHER_CATEGORY: ServiceCategoryInfo = {
  slug: 'other',
  label: 'Other services',
  icon: FileTextIcon,
};

/** Category for a slug from the URL or the data (accepts old aliases). */
export function findCategory(slug?: string | null) {
  if (!slug) return undefined;
  return SERVICE_CATEGORIES.find(
    c => c.slug === slug || c.aliases?.includes(slug)
  );
}

/* -------------------------------------------------------------------------- */
/* Text helpers                                                               */
/* -------------------------------------------------------------------------- */

/** Fix replacement characters left by the PDF extraction. */
export const cleanText = (text: string) =>
  text
    .replace(/PI�A/g, 'PIÑA')
    .replace(/\s*�\s*/g, ' – ')
    .trim();

const KEEP_UPPER =
  /^(BPLO|MENRO|PNP|BFP|RHU|GAD|ICT|HR|PSWDO|MDRRMO|PDRRMO|LGU|SPES|AICS|TB|DOTS|FSIC|ASU)$/;
const KEEP_LOWER = new Set([
  'of',
  'and',
  'the',
  'in',
  'for',
  'on',
  'with',
  'a',
]);

/**
 * "LOCAL CIVIL REGISTRY OFFICE (LCRO)" → "Local Civil Registry Office (LCRO)".
 * Acronyms in brackets and a few known ones stay upper case.
 */
export function titleCase(text: string) {
  const tokens = cleanText(text).split(/(\s+|-|\(|\))/);
  return tokens
    .map((word, i) => {
      if (!word.trim() || /^[-()]$/.test(word)) return word;
      const upper = word.toUpperCase();
      if (KEEP_UPPER.test(upper)) return upper;
      if (tokens[i - 1] === '(' && /^[A-Z]{2,8}$/.test(word)) return word;
      const lower = word.toLowerCase();
      if (i > 0 && KEEP_LOWER.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join('');
}

/* -------------------------------------------------------------------------- */
/* Service entries                                                            */
/* -------------------------------------------------------------------------- */

export type ServiceMode = 'online' | 'walk-in' | 'both' | 'information';

export interface ServiceEntry {
  /** Slug of the first listing: what the row links to */
  slug: string;
  title: string;
  office: string | null;
  category: ServiceCategoryInfo;
  mode: ServiceMode | null;
  audience?: NonNullable<Service['charter']>['audience'];
  official: boolean;
  /** Ease of Doing Business classification, if known */
  classification: string | null;
  description?: string;
  /** All listings merged into this entry (one or more) */
  listings: Service[];
}

const departmentNames = new Map(
  departmentsData.map(d => [d.slug, titleCase(d.office_name)])
);

export function officeName(service: Service): string | null {
  if (service.charter && service.officeDivision) return service.officeDivision;
  if (service.officeDivision) return titleCase(service.officeDivision);
  const slugs = Array.isArray(service.officeSlug)
    ? service.officeSlug
    : [service.officeSlug];
  for (const slug of slugs) {
    const name = slug && departmentNames.get(slug);
    if (name) return name;
  }
  return null;
}

export const serviceTitle = (service: Service) =>
  cleanText(service.plainLanguageName || service.service);

/** Return the application mode when the listing supports one. */
export function listingMode(service: Service): ServiceMode | null {
  if (service.website || service.url) return 'online';
  if (service.type === 'information') return 'information';
  // The provincial edition does not consistently specify how to apply.
  return service.charter ? null : 'walk-in';
}

function combineModes(modes: ServiceEntry['mode'][]): ServiceEntry['mode'] {
  const set = new Set(modes);
  if (set.has('online') && set.has('walk-in')) return 'both';
  if (set.has('online')) return 'online';
  if (set.has('walk-in')) return 'walk-in';
  return set.has('information') ? 'information' : null;
}

function buildEntries(): ServiceEntry[] {
  const groups = new Map<string, Service[]>();
  for (const service of getMergedServices()) {
    const key = [
      serviceTitle(service).toLowerCase(),
      officeName(service),
      service.charter?.audience,
    ].join('|');
    const list = groups.get(key);
    if (list) list.push(service);
    else groups.set(key, [service]);
  }

  return Array.from(groups.values()).map(listings => {
    const first = listings[0];
    const classes = new Set(listings.map(l => l.classification ?? null));
    const classification = classes.has(null)
      ? null
      : classes.size > 1
        ? 'Mixed'
        : (first.classification ?? null);
    return {
      slug: first.slug,
      title: serviceTitle(first),
      office: officeName(first),
      category: findCategory(first.category.slug) ?? OTHER_CATEGORY,
      audience: first.charter?.audience,
      mode: combineModes(listings.map(listingMode)),
      official: first.source !== 'community',
      classification,
      description: first.description,
      listings,
    };
  });
}

let cache: ServiceEntry[] | null = null;
let publicEntries: ServiceEntry[] | null = null;

/** Public services A–Z by default. Include internal procedures for Charter browsing. */
export function getServiceEntries(
  scope: 'public' | 'all' = 'public'
): ServiceEntry[] {
  if (!cache) {
    cache = buildEntries().sort((a, b) => a.title.localeCompare(b.title));
  }
  if (scope === 'all') return cache;
  return (publicEntries ??= cache.filter(e => isPublicAudience(e.audience)));
}

/** The entry that contains a listing slug (detail pages). */
export function getServiceEntry(slug: string): ServiceEntry | undefined {
  return getServiceEntries('all').find(e =>
    e.listings.some(l => l.slug === slug)
  );
}

/* -------------------------------------------------------------------------- */
/* Labels                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Legal time limit under the Ease of Doing Business Act (R.A. 11032):
 * simple 3 working days, complex 7.
 */
export function timeLimitLabel(
  classification: ServiceEntry['classification'] | undefined
) {
  switch (classification) {
    case 'Simple':
      return 'Simple · up to 3 working days';
    case 'Complex':
      return 'Complex · up to 7 working days';
    case 'Mixed':
      return 'Simple or complex · up to 7 working days';
    default:
      return null;
  }
}

export const MODE_LABELS: Record<ServiceMode, string> = {
  online: 'Online',
  'walk-in': 'Walk-in',
  both: 'Walk-in or online',
  information: 'Information',
};

/** Sort by the highest listed complexity, leaving unclassified records last. */
export function classificationRank(value: ServiceEntry['classification']) {
  if (!value) return 3;
  if (/technical/i.test(value)) return 2;
  if (/complex|mixed/i.test(value)) return 1;
  return /simple/i.test(value) ? 0 : 3;
}

/* -------------------------------------------------------------------------- */
/* Help links                                                                 */
/* -------------------------------------------------------------------------- */

/** Pre-filled GitHub issue asking the community to add a missing service. */
export function suggestServiceUrl(query?: string) {
  const title = query
    ? `[Service] Add: ${query}`
    : '[Service] Suggest a missing service';
  return `${config.portal.githubUrl}/issues/new?title=${encodeURIComponent(title)}`;
}

/** Pre-filled GitHub issue to correct a service page. */
export function suggestEditUrl(serviceName: string) {
  return `${config.portal.githubUrl}/issues/new?title=${encodeURIComponent(
    `[Edit] ${serviceName}`
  )}`;
}
