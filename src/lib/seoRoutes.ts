/**
 * Search-engine titles and descriptions for every route that doesn't set
 * its own with <SEO title=…>. Kept free of large data imports on purpose:
 * this file ships in the main bundle, so dynamic routes are named from their
 * URL slug and a small town list.
 *
 * Guidelines: put the main search phrase first ("Things to do in Malay,
 * Aklan"), keep titles under ~60 characters including " | BetterAklan",
 * and write descriptions as one useful sentence of 120–160 characters.
 */
import { config } from './lguConfig';

export interface RouteSeo {
  title: string;
  description: string;
}

const brand = config.portal.name;
const lgu = config.lgu.name;
const withBrand = (title: string) => `${title} | ${brand}`;

/** The 17 municipalities, keyed by the short slug used in URLs. */
export const TOWN_NAMES: Record<string, string> = {
  altavas: 'Altavas',
  balete: 'Balete',
  banga: 'Banga',
  batan: 'Batan',
  buruanga: 'Buruanga',
  ibajay: 'Ibajay',
  kalibo: 'Kalibo',
  lezo: 'Lezo',
  libacao: 'Libacao',
  madalag: 'Madalag',
  makato: 'Makato',
  malay: 'Malay',
  malinao: 'Malinao',
  nabas: 'Nabas',
  'new-washington': 'New Washington',
  numancia: 'Numancia',
  tangalan: 'Tangalan',
};

const AIRPORTS: Record<string, { name: string; code: string }> = {
  kalibo: { name: 'Kalibo International Airport', code: 'KLO' },
  caticlan: { name: 'Godofredo P. Ramos Airport, Caticlan', code: 'MPH' },
};

const townFromSlug = (slug: string) =>
  TOWN_NAMES[slug.replace(/^municipality-of-/, '')];

/** "provincial-health-office" -> "Provincial Health Office" */
const titleFromSlug = (slug: string) =>
  decodeURIComponent(slug)
    .split('-')
    .filter(Boolean)
    .map(w =>
      /^(of|and|the|for|in)$/.test(w)
        ? w
        : w.charAt(0).toUpperCase() + w.slice(1)
    )
    .join(' ');

const STATIC: Record<string, RouteSeo> = {
  '/': {
    title: `${brand}: ${lgu} Services, Towns, Tourism & Open Data`,
    description: `Community portal for the Province of ${lgu}: step-by-step government services, all 17 towns, tourism, the provincial budget and public data. Free and volunteer-run.`,
  },
  '/government/elected-officials': {
    title: withBrand(`Elected Officials of ${lgu}`),
    description: `Who leads ${lgu}: the Governor, Vice Governor, district representatives and the Sangguniang Panlalawigan (Provincial Board), with office phone numbers.`,
  },
  '/government/elected-officials/committees': {
    title: withBrand(`${lgu} Provincial Board Committees`),
    description: `Standing committees of the Sangguniang Panlalawigan of ${lgu}: who chairs them and what each committee covers.`,
  },
  '/government/departments': {
    title: withBrand(`${lgu} Provincial Offices Directory`),
    description: `All offices of the Provincial Government of ${lgu} in one searchable list, with department heads and local phone numbers at the Capitol in Kalibo.`,
  },
  '/government/municipalities': {
    title: withBrand(`${lgu}'s 17 Municipalities: Mayors & Town Halls`),
    description: `All 17 towns of ${lgu}, from Altavas to Tangalan: the mayor, town hall phone number, population and things to do in each municipality.`,
  },
  '/tourism': {
    title: withBrand(`${lgu} Tourism: Boracay, Ati-Atihan & 17 Towns`),
    description: `Plan a trip to ${lgu}: Boracay's beaches, waterfalls and mangroves, the Ati-Atihan and town festival calendar, places to stay and how to get here.`,
  },
  '/tourism/explore': {
    title: withBrand(`Explore ${lgu}: Interactive Tourism Map`),
    description: `An interactive map of ${lgu}'s tourist spots, festivals, places to stay and local products across all 17 towns, with search, Near me and a trip planner.`,
  },
  '/tourism/accommodations/boracay': {
    title: withBrand('Where to Stay in Boracay: DOT-Listed Hotels'),
    description:
      'Search the DOT-listed hotels, resorts and inns on Boracay Island by area, from Station 1 to Bulabog, and see them on a map.',
  },
  '/tourism/accommodations/mainland': {
    title: withBrand(`Where to Stay in Mainland ${lgu}`),
    description: `DOT-listed hotels, resorts and inns in Kalibo, Malay, New Washington and the other towns of mainland ${lgu}, with a map.`,
  },
  '/tourism/getting-here': {
    title: withBrand('Flights to Kalibo & Caticlan (Boracay)'),
    description:
      "Departures and arrivals at Kalibo International Airport (KLO) and Caticlan's Godofredo P. Ramos Airport (MPH), plus how to get from each airport to Boracay.",
  },
  '/statistics': {
    title: withBrand(`${lgu} Population by Town: 2024 Census`),
    description: `How many people live in ${lgu} and in each of its 17 towns, from the PSA 2024 Census of Population, with growth since 2010 and the fastest-growing towns.`,
  },
  '/statistics/competitiveness': {
    title: withBrand(`${lgu} Competitiveness Index (CMCI)`),
    description: `How ${lgu} and its towns score in the DTI Cities and Municipalities Competitiveness Index: economy, government efficiency, infrastructure and resilience.`,
  },
  '/statistics/provincial-income': {
    title: withBrand(`${lgu} Provincial Income and Revenue`),
    description: `Where the Province of ${lgu}'s money comes from: national tax allotment, local taxes and other income, year by year.`,
  },
  '/transparency': {
    title: withBrand(`${lgu} Open Government: Budget & Spending`),
    description: `See how the Province of ${lgu} raises and spends money, what it builds and who it buys from, from public records with their sources.`,
  },
  '/transparency/budget': {
    title: withBrand(`${lgu} Provincial Budget`),
    description: `The Province of ${lgu}'s annual budget in plain language: income, spending by office and how it changes from year to year.`,
  },
  '/transparency/procurement': {
    title: withBrand(`${lgu} Procurement and Contracts`),
    description: `What the Provincial Government of ${lgu} plans to buy and who won the contracts, from the Annual Procurement Plan and PhilGEPS.`,
  },
  '/transparency/infrastructure': {
    title: withBrand(`${lgu} Infrastructure Projects (DPWH)`),
    description: `Road, bridge and building projects in ${lgu} with location, cost and status, from DPWH records.`,
  },
  '/map': {
    title: withBrand(`Map of ${lgu}: Towns, Tourist Spots & Hotels`),
    description: `Interactive map of ${lgu}: the 17 town boundaries, tourist spots, places to stay and airports, with the weather in each town.`,
  },
  '/data/weather': {
    title: withBrand(`${lgu} Weather Today & 5-Day Forecast`),
    description: `Current weather in Kalibo and across ${lgu}, with the hourly and 5-day forecast.`,
  },
  '/data/forex': {
    title: withBrand('Peso Exchange Rates Today (BSP)'),
    description:
      "Today's Philippine peso exchange rates for the US dollar and other currencies, from the Bangko Sentral ng Pilipinas reference rates.",
  },
};

// Same page, two URLs
STATIC['/statistics/population'] = STATIC['/statistics'];

/** Title and description for a pathname, or null if it has none here. */
export function getRouteSeo(pathname: string): RouteSeo | null {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (STATIC[path]) return STATIC[path];

  let m = path.match(/^\/tourism\/getting-here\/([^/]+)$/);
  if (m && AIRPORTS[m[1]]) {
    const a = AIRPORTS[m[1]];
    return {
      title: withBrand(`${a.name} (${a.code}): Flights Today`),
      description: `Today's departures and arrivals at ${a.name} (${a.code}), plus transfers to Boracay and the rest of ${lgu}.`,
    };
  }

  m = path.match(/^\/tourism\/([^/]+)$/);
  if (m && townFromSlug(m[1])) {
    const town = townFromSlug(m[1]);
    return {
      title: withBrand(`Things to Do in ${town}, ${lgu}`),
      description: `Tourist spots, festivals and local food in ${town}, ${lgu}, with where to stay and how to get there.`,
    };
  }

  m = path.match(/^\/government\/municipalities\/([^/]+)$/);
  if (m && townFromSlug(m[1])) {
    const town = townFromSlug(m[1]);
    return {
      title: withBrand(`${town}, ${lgu}: Mayor, Town Hall & Contacts`),
      description: `Municipality of ${town}, ${lgu}: the mayor and officials, town hall phone and address, population, and links to local services and things to do.`,
    };
  }

  m = path.match(/^\/government\/departments\/([^/]+)$/);
  if (m) {
    const office = titleFromSlug(m[1]);
    return {
      title: withBrand(`${office}, ${lgu}`),
      description: `${office} of the Provincial Government of ${lgu}: who heads it, how to reach it and the services it offers.`,
    };
  }

  return null;
}
