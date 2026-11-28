/**
 * Data and curated copy for the home page (Figma: "Home v2", 71:4547 desktop,
 * 73:4835 phone). Everything that the repo already has data for is derived
 * here, so the home page never drifts from the pages it links to.
 */
import {
  BanknoteIcon,
  BriefcaseIcon,
  FileTextIcon,
  GraduationCapIcon,
  HeartPulseIcon,
  LucideIcon,
  SproutIcon,
  UsersIcon,
  WrenchIcon,
} from 'lucide-react';

import { getMergedServices, getServiceBySlug } from '@/lib/services';
import { getServiceEntries } from '@/pages/services/serviceModel';

import departmentsData from '@/data/directory/departments.json';
import executiveData from '@/data/directory/executive.json';
import municipalData from '@/data/directory/municipal.json';
import { Photo, municipalityPhotos, photos } from '@/data/photos';
import serviceCategories from '@/data/service_categories.json';
import populationData from '@/data/statistics/population.json';
import accommodationsData from '@/data/tourism/accommodations.json';
import budgetSummary from '@/data/transparency/budgetSummary';
import type { Service } from '@/types/servicesTypes';

/* -------------------------------------------------------------------------- */
/* Small helpers                                                              */
/* -------------------------------------------------------------------------- */

/** "Certificates & Vital Records" -> "Certificates & vital records" */
const sentence = (s: string) =>
  s ? s.charAt(0) + s.slice(1).toLowerCase() : s;

const KEEP_UPPER = new Set(['CPA', 'MD', 'II', 'III', 'IV', 'RN', 'PHD']);

/** "HON. FROLIBAR S. BAUTISTA, CPA" -> "Hon. Frolibar S. Bautista, CPA" */
export const formatPersonName = (name: string) =>
  name
    .split(/\s+/)
    .map(word => {
      const bare = word.replace(/[.,]/g, '').toUpperCase();
      if (KEEP_UPPER.has(bare)) return word.toUpperCase();
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');

/** "(036) 262-3241" -> "tel:0362623241" */
export const telHref = (phone: string) =>
  `tel:${phone.split(/local|loc\.|ext/i)[0].replace(/[^\d+]/g, '')}`;

/** "Jose Enrique M. Miraflores" -> "JM" */
export const initials = (name: string) => {
  const words = name
    .replace(/^(hon|atty|dr|engr)\.?\s+/i, '')
    .split(/\s+/)
    .filter(w => !/^(jr|sr|ii|iii|iv)\.?$/i.test(w));
  const first = words[0]?.charAt(0) ?? '';
  const last = words.length > 1 ? words[words.length - 1].charAt(0) : '';
  return (first + last).toUpperCase();
};

/* -------------------------------------------------------------------------- */
/* Services                                                                   */
/* -------------------------------------------------------------------------- */

const allServices = getMergedServices();

/** Number of service guides listed on /services (duplicates merged there) */
export const serviceCount = getServiceEntries().length;

const serviceCategorySlugs = new Set(allServices.map(s => s.category.slug));

/**
 * service_categories.json and the merged service data don't always agree on
 * a slug ("social-services-assistance" vs "social-services"); link to the one
 * the /services filter actually matches.
 */
const resolveCategorySlug = (slug: string) =>
  serviceCategorySlugs.has(slug)
    ? slug
    : (Array.from(serviceCategorySlugs).find(s => slug.startsWith(s)) ?? slug);

interface CategoryCopy {
  title: string;
  /** Shorter label for the 2-up phone grid */
  short: string;
  description: string;
  icon: LucideIcon;
  /** Shown on phones too (the phone design keeps six) */
  phone: boolean;
}

const CATEGORY_COPY: Record<string, CategoryCopy> = {
  'certificates-vital-records': {
    title: 'Certificates & records',
    short: 'Records',
    description: 'Birth, death and marriage',
    icon: FileTextIcon,
    phone: true,
  },
  'business-trade-investment': {
    title: 'Business & trade',
    short: 'Business',
    description: 'Permits and registration',
    icon: BriefcaseIcon,
    phone: true,
  },
  'social-services-assistance': {
    title: 'Social services',
    short: 'Social services',
    description: 'Seniors, PWD, solo parents',
    icon: UsersIcon,
    phone: true,
  },
  'health-wellness': {
    title: 'Health',
    short: 'Health',
    description: 'Vaccines, certificates, aid',
    icon: HeartPulseIcon,
    phone: true,
  },
  'taxation-payments': {
    title: 'Taxes & payments',
    short: 'Taxes',
    description: 'Property and business tax',
    icon: BanknoteIcon,
    phone: true,
  },
  'agriculture-economic-development': {
    title: 'Agriculture',
    short: 'Agriculture',
    description: 'Farm and fishery support',
    icon: SproutIcon,
    phone: false,
  },
  'infrastructure-public-works': {
    title: 'Public works',
    short: 'Public works',
    description: 'Permits and repairs',
    icon: WrenchIcon,
    phone: false,
  },
  'education-scholarship': {
    title: 'Education',
    short: 'Education',
    description: 'Scholarships and grants',
    icon: GraduationCapIcon,
    phone: true,
  },
};

export interface CategoryTile extends CategoryCopy {
  slug: string;
  href: string;
}

/** The eight category tiles, in service_categories.json order. */
export const categoryTiles: CategoryTile[] = serviceCategories.categories
  .filter(c => c.slug in CATEGORY_COPY)
  .map(c => ({
    ...CATEGORY_COPY[c.slug],
    slug: c.slug,
    href: `/services?category=${resolveCategorySlug(c.slug)}`,
  }));

export interface FeaturedService {
  slug: string;
  title: string;
  category: string;
  /** Processing time when the guide lists a short one */
  time?: string;
  /** "Official guide" (Citizens Charter) or "Community guide" */
  trust: string;
  phone: boolean;
}

const FEATURED: { slug: string; title: string; phone: boolean }[] = [
  {
    slug: 'application-and-issuance-of-marriage-license',
    title: 'Get a marriage license',
    phone: true,
  },
  {
    slug: 'business-registration-new-applicant---online',
    title: 'Register your business online',
    phone: true,
  },
  {
    slug: 'business-registration-renewal-online',
    title: 'Renew your business registration',
    phone: false,
  },
  {
    slug: 'issuance-of-animal-health-certificates-certificate-of-acceptance-certificate-to-travel-livestock-fish-and-companion-animal',
    title: 'Get an animal health certificate',
    phone: false,
  },
  {
    slug: 'payment-of-market-fees-rental',
    title: 'Pay market fees',
    phone: true,
  },
  {
    slug: 'solo-parents-cash-subsidy',
    title: 'Apply for a solo parent cash subsidy',
    phone: false,
  },
];

/**
 * First short, readable time the guide lists:
 * "10 days posting (issued on 11th day)" -> "10 days posting". Fragments and
 * long notes are skipped so the row falls back to the trust label.
 */
const shortTime = (s: Service): string | undefined =>
  [s.turnaroundTime, s.processingTime, s.quickInfo?.processingTime]
    .map(raw =>
      (raw ?? '')
        .replace(/\(.*?\)/g, '')
        .replace(/\*/g, '')
        .trim()
    )
    .find(
      t =>
        t.length > 0 &&
        t.length <= 28 &&
        /^(\d|up to|within|same|immediate)/i.test(t)
    );

export const featuredServices: FeaturedService[] = FEATURED.flatMap(f => {
  const s = getServiceBySlug(f.slug);
  if (!s) return [];
  return [
    {
      slug: s.slug,
      title: f.title,
      category: sentence(s.category.name),
      time: shortTime(s),
      trust: s.source === 'community' ? 'Community guide' : 'Official guide',
      phone: f.phone,
    },
  ];
});

/** Popular searches under the hero search box */
export const popularSearches: { label: string; slug: string }[] = [
  {
    label: 'Marriage license',
    slug: 'application-and-issuance-of-marriage-license',
  },
  {
    label: 'Business registration',
    slug: 'business-registration-new-applicant---online',
  },
  { label: 'Market fees', slug: 'payment-of-market-fees-rental' },
  {
    label: 'Animal health certificate',
    slug: 'issuance-of-animal-health-certificates-certificate-of-acceptance-certificate-to-travel-livestock-fish-and-companion-animal',
  },
  { label: 'Solo parent subsidy', slug: 'solo-parents-cash-subsidy' },
];

export const popularHref = (p: { label: string; slug: string }) =>
  getServiceBySlug(p.slug)
    ? `/services/${p.slug}`
    : `/search?q=${encodeURIComponent(p.label)}`;

/* -------------------------------------------------------------------------- */
/* Towns                                                                      */
/* -------------------------------------------------------------------------- */

export interface Town {
  /** Directory slug, e.g. "municipality-of-kalibo" (route param) */
  slug: string;
  /** Short slug, e.g. "kalibo" (photos, tourism) */
  key: string;
  name: string;
  mayor?: string;
  phone?: string;
  photo?: Photo;
}

/** "KALIBO (Capital)" -> "Kalibo" */
const townName = (raw: string) =>
  raw
    .replace(/\(.*?\)/g, '')
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, c => c.toUpperCase());

export const towns: Town[] = municipalData
  .map(m => {
    const key = m.slug.replace('municipality-of-', '');
    const mayor = m.officials.find(o => /mayor/i.test(o.role));
    const photoId = municipalityPhotos[key];
    return {
      slug: m.slug,
      key,
      name: townName(m.barangay_name),
      mayor: mayor ? formatPersonName(mayor.name) : undefined,
      phone: m.trunkline[0],
      photo: photoId ? photos[photoId] : undefined,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

const FEATURED_TOWNS = ['kalibo', 'malay', 'ibajay', 'new-washington'];

export const featuredTowns: Town[] = FEATURED_TOWNS.flatMap(key => {
  const t = towns.find(x => x.key === key);
  return t ? [t] : [];
});

/* -------------------------------------------------------------------------- */
/* Open government numbers                                                    */
/* -------------------------------------------------------------------------- */

const formatPesoShort = (n: number) =>
  n >= 1e9
    ? `₱${(n / 1e9).toFixed(2)}B`
    : n >= 1e6
      ? `₱${(n / 1e6).toFixed(1)}M`
      : `₱${n.toLocaleString('en-PH')}`;

const budgetYear =
  budgetSummary.find(y => y.status === 'current' && y.expenditure) ??
  [...budgetSummary].reverse().find(y => y.expenditure?.totalExpenditures);

const latestPopulation =
  populationData.municipality.history[
    populationData.municipality.history.length - 1
  ];

export interface OpenGovStat {
  value: string;
  label: string;
  /** Shorter label on phones */
  short: string;
  source: string;
  href: string;
}

export const openGovStats: OpenGovStat[] = [
  ...(budgetYear?.expenditure?.totalExpenditures
    ? [
        {
          value: formatPesoShort(budgetYear.expenditure.totalExpenditures),
          label: `Provincial budget, ${budgetYear.year}`,
          short: `Budget, ${budgetYear.year}`,
          source: 'Annual Budget Report',
          href: '/transparency/budget',
        },
      ]
    : []),
  ...(latestPopulation
    ? [
        {
          value: latestPopulation.population.toLocaleString('en-PH'),
          label: 'People in Aklan',
          short: `People (${latestPopulation.year})`,
          source: `PSA Census ${latestPopulation.year}`,
          href: '/statistics/population',
        },
      ]
    : []),
  {
    value: String(departmentsData.length),
    label: 'Provincial offices',
    short: 'Provincial offices',
    source: 'Department directory',
    href: '/government/departments',
  },
  {
    value: String(towns.length),
    label: 'Municipalities',
    short: 'Towns',
    source: `From ${towns[0]?.name} to ${towns[towns.length - 1]?.name}`,
    href: '/government/municipalities',
  },
];

export const departmentCount = departmentsData.length;

/* -------------------------------------------------------------------------- */
/* Leaders                                                                    */
/* -------------------------------------------------------------------------- */

export interface Leader {
  role: string;
  name: string;
  initials: string;
  phone: string | null;
}

export const leaders: Leader[] = ['Governor', 'Vice Governor'].flatMap(role => {
  const p = executiveData.find(e => e.role === role);
  return p
    ? [
        {
          role,
          name: `Hon. ${p.name}`,
          initials: initials(p.name),
          phone: p.phone,
        },
      ]
    : [];
});

/* -------------------------------------------------------------------------- */
/* Tourism + history                                                          */
/* -------------------------------------------------------------------------- */

export const boracayStays = accommodationsData.filter(
  a => a.area === 'boracay'
).length;

/**
 * Curated to match the design and Aklan Day: the province was created by
 * Republic Act 1414, signed April 25, 1956.
 */
export const historyEvents = [
  {
    year: 'Before 1500s',
    title: 'The Aklan people',
    description:
      'Home of the Ati and the Aklanon-speaking communities, with their own language and traditions.',
  },
  {
    year: '1581',
    title: 'Spanish missions',
    description:
      'Missions begin, and communities are reorganised into pueblos.',
  },
  {
    year: '1700s',
    title: 'Ati-Atihan begins',
    description:
      'A celebration of the Ati people that grows into one of the country’s oldest festivals.',
  },
  {
    year: '1956',
    title: 'Aklan becomes a province',
    description:
      'Separated from Capiz by Republic Act 1414, marked every April 25 as Aklan Day.',
  },
];

/** Every photo the home page shows, for the credit line. */
export const homePhotos: Photo[] = Array.from(
  new Set([
    photos['atiatihan-1'],
    photos['boracay-1'],
    photos['cathedral-0'],
    ...featuredTowns.flatMap(t => (t.photo ? [t.photo] : [])),
    photos['hero-2'],
    photos['atiatihan-0'],
    photos['jawili-0'],
    photos['museo-1'],
  ])
);
