/**
 * Normalised tourism data for the overview and the 17 town pages.
 *
 * Built once from municipalities.json (official provincial tourism pages),
 * accommodations.json (DOT-listed places to stay) and the curated layer in
 * ./curated.ts. Names are shown in Title Case instead of the source's
 * UPPER CASE.
 */
import { config } from '@/lib/lguConfig';

import { Photo, PhotoId, municipalityPhotos, photos } from '@/data/photos';
import type { Accommodation, MunicipalityTourism } from '@/types/tourism';

import accommodationsData from './accommodations.json';
import {
  AirportCode,
  CalendarEntry,
  Fact,
  SpotKind,
  festivalCalendar,
  festivalTitles,
  productOverrides,
  spotOverrides,
  townGuides,
} from './curated';
import municipalitiesData from './municipalities.json';

export * from './curated';

/* -------------------------------------------------------------------------- */
/* Text helpers                                                               */
/* -------------------------------------------------------------------------- */

const MINOR_WORDS = new Set([
  'of',
  'and',
  'the',
  'in',
  'for',
  'on',
  'with',
  'de',
  'del',
  'delos',
  'los',
  'y',
  'sa',
  'at',
  'or',
]);
const ACRONYMS = new Set(['ASU', 'DOT']);
const ROMAN = /^(x{0,3})(ix|iv|v?i{0,3})$/i;

const capitaliseFirstLetter = (word: string) =>
  word.replace(/\p{L}/u, c => c.toUpperCase());

/** Upper-case the first character only when it is a letter ("8 kms" stays). */
const sentenceStart = (text: string) =>
  text.replace(/^\p{Ll}/u, c => c.toUpperCase());

/** "KALIBO STO. NIÑO ATI-ATIHAN FESTIVAL" -> "Kalibo Sto. Niño Ati-Atihan Festival" */
export function titleCase(text: string): string {
  return text
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word, index) => {
      const bare = word.replace(/[^\p{L}]/gu, '');
      if (ACRONYMS.has(bare.toUpperCase())) return word.toUpperCase();
      if (bare.length > 1 && ROMAN.test(bare)) return word.toUpperCase();
      if (index > 0 && MINOR_WORDS.has(word)) return word;
      // Capitalise each hyphenated part of three letters or more
      // ("Ati-Atihan", "Manoc-Manoc", but "Kabuhi-an")
      const parts = word.split('-');
      return parts
        .map((part, i) =>
          i === 0 || part.length >= 3 || part === parts[0]
            ? capitaliseFirstLetter(part)
            : part
        )
        .join('-');
    })
    .join(' ');
}

/** "Boracay Island" -> "boracay-island" */
export const slugify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const cleanSpaces = (s: string) => s.replace(/\s+/g, ' ').trim();

/**
 * Entries without a name often start with their own title:
 * "ARIEL’S POINT (formerly Batasan Point) – Touted as …".
 */
function splitLeadingTitle(
  description: string
): { title: string; rest: string } | null {
  const idx = description.indexOf(' – ');
  if (idx <= 0 || idx > 90) return null;
  const head = description.slice(0, idx);
  // Needs at least one run of two capital letters to look like a title
  if (!/[A-ZÑ]{2,}/.test(head)) return null;
  return { title: head.trim(), rest: description.slice(idx + 3).trim() };
}

/** Sentence-case a description and join "is a …" fragments to their title. */
function cleanDescription(description: string, title: string): string {
  const text = cleanSpaces(description);
  if (/^is\s/i.test(text)) return `${title} i${text.slice(1)}`;
  return sentenceStart(text);
}

/* -------------------------------------------------------------------------- */
/* Spot kinds and facts                                                       */
/* -------------------------------------------------------------------------- */

const KIND_RULES: [SpotKind, RegExp][] = [
  ['falls', /falls|spring/i],
  ['cave', /\bcaves?\b/i],
  ['river', /\brivers?\b|cruise/i],
  ['beach', /beach|island|\bpoint\b|baybay|coral|marine/i],
  [
    'nature',
    /mangrove|eco|forest|reforestation|garden|farm|trees|sanctuary|katunggan|wildlife/i,
  ],
  ['hills', /\bhills?\b|mountain|trek|taroytoy|mountaineering|rocks/i],
  [
    'heritage',
    /church|cathedral|shrine|monument|marker|relic|convent|historical|birthplace/i,
  ],
  ['culture', /museum|museo|village|center|university|sports|plaza|living/i],
];

function classifySpot(title: string, description: string): SpotKind {
  for (const [kind, re] of KIND_RULES) if (re.test(title)) return kind;
  for (const [kind, re] of KIND_RULES) if (re.test(description)) return kind;
  return 'culture';
}

/** "Good to know" facts pulled out of a long description (max 3). */
function extractFacts(description: string): Fact[] {
  const facts: Fact[] = [];
  const fee = description.match(
    /entrance fee (?:is |of )?(?:P|Php|₱)\s?(\d+)/i
  );
  if (fee) facts.push({ icon: 'ticket', text: `Entrance ₱${fee[1]}` });

  // Only where the text says the spot is *in* / *at* a barangay (not where
  // someone was born, or where a beach stretches from / to)
  const brgy = description.match(
    /(?<!born |captured )\b(?:in|at)\s+(?:the coast of\s+)?(?:Brgy\.?|Barangay)\s+([A-Z][\p{L}-]+(?:\s[A-Z][\p{L}-]+)?)/u
  );
  if (brgy) facts.push({ icon: 'pin', text: `Brgy. ${brgy[1]}` });

  const dist = description.match(
    /(\d+(?:\.\d+)?)\s?kms?\.?\s+(?:away\s+)?(from|southwest of|west of|east of|north of|south of)\s+(?:Brgy\.\s+)?(?:the\s+)?([A-Z][\p{L}]+)/u
  );
  if (dist)
    facts.push({
      icon: 'route',
      text: `${dist[1]} km ${dist[2] === 'from' ? 'from' : dist[2]} ${dist[3]}`,
    });

  if (/snorkel|scuba|dive site/i.test(description))
    facts.push({ icon: 'swim', text: 'Snorkelling and diving' });
  else if (/swimming pool/i.test(description))
    facts.push({ icon: 'swim', text: 'Swimming pool' });
  else if (/\bswimming\b|\bdiving\b/i.test(description))
    facts.push({ icon: 'swim', text: 'Swimming' });

  if (/\bhik(e|ing)\b|trek/i.test(description))
    facts.push({ icon: 'walk', text: 'Reached on foot' });
  if (/camping/i.test(description))
    facts.push({ icon: 'camp', text: 'Camping' });

  return facts.slice(0, 3);
}

/* -------------------------------------------------------------------------- */
/* Places to stay (DOT list)                                                  */
/* -------------------------------------------------------------------------- */

const accommodations = accommodationsData as Accommodation[];

export interface AreaCount {
  label: string;
  count: number;
}

const BORACAY_AREAS = [
  'Station 1',
  'Station 2',
  'Station 3',
  'Bolabog',
  'Yapak',
  'Diniwid',
  'Angol',
];

const boracayStays = accommodations.filter(a => a.area === 'boracay');
const mainlandStays = accommodations.filter(a => a.area === 'mainland');

const mainlandByTown = mainlandStays.reduce<Record<string, number>>(
  (acc, a) => {
    if (a.municipality) acc[a.municipality] = (acc[a.municipality] ?? 0) + 1;
    return acc;
  },
  {}
);

export const stays = {
  total: accommodations.length,
  boracay: {
    total: boracayStays.length,
    areas: BORACAY_AREAS.map(label => ({
      label,
      count: boracayStays.filter(a =>
        a.address.toLowerCase().includes(label.toLowerCase())
      ).length,
    }))
      .filter(a => a.count > 0)
      .sort((a, b) => b.count - a.count),
  },
  mainland: {
    total: mainlandStays.length,
    towns: Object.entries(mainlandByTown)
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count),
  },
};

/* -------------------------------------------------------------------------- */
/* Towns                                                                      */
/* -------------------------------------------------------------------------- */

export interface Spot {
  /** Anchor id on the town page, e.g. "spot-boracay-island" */
  id: string;
  title: string;
  kind: SpotKind;
  /** Short summary when curated, otherwise the cleaned official text */
  description: string;
  /** Full official text when a curated summary is shown */
  fullDescription?: string;
  facts: Fact[];
  photo?: Photo;
  /** Its record id on the Explore map, when it has one */
  mapId?: string;
}

export interface FestivalDate {
  months: number[];
  /** Short date for the date box, e.g. "15", "12–23", "3rd Sun" */
  day?: string;
  /** "June 15", "ends on the 3rd Sunday" */
  label?: string;
}

export interface TownFestival {
  id: string;
  title: string;
  description: string;
  date?: FestivalDate;
  /** Its record id on the Explore map, when it has one */
  mapId?: string;
}

export interface TownProduct {
  id: string;
  title: string;
  description: string;
}

export interface Town {
  slug: string;
  name: string;
  tagline: string;
  knownFor: string;
  airport: AirportCode;
  photo: Photo;
  spots: Spot[];
  festivals: TownFestival[];
  products: TownProduct[];
  /** DOT-listed places to stay in the town (Boracay counts for Malay) */
  stays: { total: number; boracay: number; mainland: number };
  /** Official provincial tourism page this content is adapted from */
  sourceUrl: string;
  /** Our own government profile for the municipality */
  profileUrl: string;
}

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
export const monthShort = (m: number) => MONTHS_SHORT[m - 1];

const ordinal = (n: number) =>
  n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : `${n}th`;

/** "15", "12–23", "3rd Sun" for a calendar entry */
export function entryDay(entry: CalendarEntry): string | undefined {
  const r = entry.rule;
  if (!r) return undefined;
  if ('day' in r) return r.endDay ? `${r.day}–${r.endDay}` : String(r.day);
  return `${ordinal(r.nth)} ${r.weekday === 'SU' ? 'Sun' : 'Fri'}`;
}

function festivalDate(slug: string, key: string): FestivalDate | undefined {
  const entries = festivalCalendar.filter(
    e => e.towns.includes(slug) && key.includes(e.match)
  );
  if (entries.length === 0) return undefined;
  const first = entries[0];
  return {
    months: entries.map(e => e.month),
    day: entries.length === 1 ? entryDay(first) : undefined,
    label:
      entries.length === 1
        ? first.whenLong
        : entries.map(e => MONTHS[e.month - 1]).join(' and '),
  };
}

function buildTown(m: MunicipalityTourism): Town {
  const guide = townGuides[m.slug];
  const photoId: PhotoId = guide?.heroPhoto ?? municipalityPhotos[m.slug];

  const spots: Spot[] = m.attractions.map((a, index) => {
    const key = `${m.slug}/${a.name ?? `#${index}`}`;
    const override = spotOverrides[key] ?? {};
    const leading = a.name ? null : splitLeadingTitle(a.description);
    const rawTitle = override.title ?? a.name ?? leading?.title ?? m.name;
    const title = override.title ?? titleCase(rawTitle);
    const official = cleanDescription(leading?.rest ?? a.description, title);
    return {
      id: `spot-${slugify(title)}`,
      title,
      kind: override.kind ?? classifySpot(rawTitle, official),
      description: override.summary ?? official,
      fullDescription: override.summary ? official : undefined,
      facts: override.facts ?? extractFacts(official),
      photo: override.photo ? photos[override.photo] : undefined,
      // Explore numbers records by their index in the source list
      mapId: a.name ? `place-${m.slug}-${index}` : undefined,
    };
  });

  // Featured spots first (curated order), then spots with a photo, then the rest
  const featured = guide?.featuredSpots ?? [];
  const rank = (s: Spot) => {
    const i = featured.indexOf(s.title);
    if (i >= 0) return i;
    return s.photo ? 100 : 200;
  };
  const orderedSpots = spots
    .map((s, i) => ({ s, i }))
    .sort((a, b) => rank(a.s) - rank(b.s) || a.i - b.i)
    .map(({ s }) => s);

  const festivals: TownFestival[] = [];
  m.festivals.forEach((f, index) => {
    const leading = f.name ? null : splitLeadingTitle(f.description);
    // An unnamed entry with no title of its own is a note, not a festival
    // ("For all other festivals and events, see …")
    if (!f.name && !leading) return;
    const key = (f.name ?? leading?.title ?? '').toUpperCase();
    const curatedTitle = Object.entries(festivalTitles).find(
      ([k]) => k.startsWith(`${m.slug}/`) && key.includes(k.split('/')[1])
    )?.[1];
    const title = curatedTitle ?? titleCase(f.name ?? leading?.title ?? '');
    festivals.push({
      id: `festival-${slugify(title)}`,
      title,
      description: cleanDescription(leading?.rest ?? f.description, title),
      date: festivalDate(m.slug, key),
      mapId: f.name ? `event-${m.slug}-${index}` : undefined,
    });
  });
  // Dated festivals in calendar order, undated last
  festivals.sort(
    (a, b) => (a.date?.months[0] ?? 13) - (b.date?.months[0] ?? 13)
  );

  const products: TownProduct[] = m.products.flatMap((p, index) => {
    const overrides = productOverrides[`${m.slug}/#${index}`];
    if (overrides)
      return overrides.map(o => ({
        id: `food-${slugify(o.title)}`,
        title: o.title,
        description: o.description ?? cleanDescription(p.description, o.title),
      }));
    const title = p.name ? titleCase(p.name) : `Local products of ${m.name}`;
    return [
      {
        id: `food-${slugify(title)}`,
        title,
        description: cleanDescription(p.description, title),
      },
    ];
  });

  const boracay = m.slug === 'malay' ? stays.boracay.total : 0;
  const mainland = mainlandByTown[m.name] ?? 0;

  return {
    slug: m.slug,
    name: m.name,
    tagline:
      guide?.tagline ??
      `Spots, festivals and local food of ${m.name}, ${config.lgu.name}.`,
    knownFor:
      guide?.knownFor ??
      spots
        .slice(0, 2)
        .map(s => s.title)
        .join(', '),
    airport: guide?.airport ?? 'KLO',
    photo: photos[photoId],
    spots: orderedSpots,
    festivals,
    products,
    stays: { total: boracay + mainland, boracay, mainland },
    sourceUrl: `https://aklan.gov.ph/tourism/${m.slug}/`,
    profileUrl: `/government/municipalities/municipality-of-${m.slug}`,
  };
}

export const towns: Town[] = (municipalitiesData as MunicipalityTourism[])
  .map(buildTown)
  .sort((a, b) => a.name.localeCompare(b.name));

export const townBySlug = (slug?: string) => towns.find(t => t.slug === slug);

export const tourismTotals = {
  towns: towns.length,
  spots: towns.reduce((n, t) => n + t.spots.length, 0),
  festivals: towns.reduce((n, t) => n + t.festivals.length, 0),
  stays: stays.total,
};

/** Festivals with no published date, for the "add a date" prompt. */
export const undatedFestivalCount = towns.reduce(
  (n, t) => n + t.festivals.filter(f => !f.date).length,
  0
);

/* -------------------------------------------------------------------------- */
/* Search                                                                     */
/* -------------------------------------------------------------------------- */

export type SearchItemType = 'spot' | 'festival' | 'food' | 'town';

export interface SearchItem {
  id: string;
  type: SearchItemType;
  title: string;
  townName: string;
  townSlug: string;
  kind?: SpotKind;
  href: string;
  photo?: Photo;
  /** Lower-cased text the query is matched against */
  haystack: string;
}

export const searchIndex: SearchItem[] = towns.flatMap(t => [
  {
    id: `town-${t.slug}`,
    type: 'town' as const,
    title: t.name,
    townName: t.name,
    townSlug: t.slug,
    href: `/tourism/${t.slug}`,
    photo: t.photo,
    haystack: `${t.name} ${t.tagline} ${t.knownFor}`.toLowerCase(),
  },
  ...t.spots.map(s => ({
    id: `${t.slug}-${s.id}`,
    type: 'spot' as const,
    title: s.title,
    townName: t.name,
    townSlug: t.slug,
    kind: s.kind,
    href: `/tourism/${t.slug}#${s.id}`,
    photo: s.photo,
    haystack:
      `${s.title} ${t.name} ${s.kind} ${s.fullDescription ?? s.description}`.toLowerCase(),
  })),
  ...t.festivals.map(f => ({
    id: `${t.slug}-${f.id}`,
    type: 'festival' as const,
    title: f.title,
    townName: t.name,
    townSlug: t.slug,
    href: `/tourism/${t.slug}#festivals`,
    haystack:
      `${f.title} ${t.name} festival ${f.date?.label ?? ''} ${f.description}`.toLowerCase(),
  })),
  ...t.products.map(p => ({
    id: `${t.slug}-${p.id}`,
    type: 'food' as const,
    title: p.title,
    townName: t.name,
    townSlug: t.slug,
    href: `/tourism/${t.slug}#food`,
    haystack: `${p.title} ${t.name} food ${p.description}`.toLowerCase(),
  })),
]);
