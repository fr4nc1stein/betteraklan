/**
 * Static, in-browser search across the whole site: services, things to do,
 * places to stay, towns, getting here and government offices.
 *
 * TESDA training results include the provider and municipality for each course.
 * Works with no server (the Meilisearch instance only indexes procurement /
 * DPWH data, see src/lib/meilisearch.ts). Matching is word-based across all
 * fields of an item ("boracay resort" finds a resort whose address says
 * Boracay); when nothing matches exactly it falls back to fuse.js fuzzy
 * matching so typos ("licence", "permt") still find something.
 */
import Fuse from 'fuse.js';
import {
  BuildingIcon,
  FileTextIcon,
  LucideIcon,
  MapPinIcon,
  PlaneIcon,
  SparklesIcon,
  BedIcon,
  GraduationCapIcon,
} from 'lucide-react';

import {
  cleanText,
  getServiceEntries,
  ServiceEntry,
  titleCase,
} from '@/pages/services/serviceModel';

import airportsData from '@/data/airports.json';
import { finder, ncLevel, programs } from '@/pages/education/tesda/training';
import departmentsData from '@/data/directory/departments.json';
import municipalOffices from '@/data/directory/municipal.json';
import { municipalityPhotos, Photo, photos } from '@/data/photos';
import accommodationsData from '@/data/tourism/accommodations.json';
import municipalitiesData from '@/data/tourism/municipalities.json';

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export type SearchKind =
  | 'things'
  | 'stays'
  | 'training'
  | 'towns'
  | 'getting'
  | 'services'
  | 'offices';

interface BaseItem {
  id: string;
  kind: SearchKind;
  title: string;
  subtitle: string;
  href: string;
  photo?: Photo;
}

export interface ThingItem extends BaseItem {
  kind: 'things';
  /** "Island", "Beach", "Festival"… */
  type: string;
  townSlug: string;
  townName: string;
  description?: string;
}

export interface StayItem extends BaseItem {
  kind: 'stays';
  area: 'boracay' | 'mainland';
}

export interface TownItem extends BaseItem {
  kind: 'towns';
  slug: string;
}

export interface ServiceItem extends BaseItem {
  kind: 'services';
  entry: ServiceEntry;
}

export interface PlainItem extends BaseItem {
  kind: 'getting' | 'offices';
}

export type SearchItem =
  | ThingItem
  | StayItem
  | (BaseItem & { kind: 'training' })
  | TownItem
  | ServiceItem
  | PlainItem;

export interface SearchKindInfo {
  kind: SearchKind;
  label: string;
  icon: LucideIcon;
}

/** Display order of the type filters (Figma 74:6467). */
export const SEARCH_KINDS: SearchKindInfo[] = [
  { kind: 'things', label: 'Things to do', icon: SparklesIcon },
  { kind: 'stays', label: 'Places to stay', icon: BedIcon },
  { kind: 'training', label: 'TESDA training', icon: GraduationCapIcon },
  { kind: 'towns', label: 'Towns', icon: MapPinIcon },
  { kind: 'getting', label: 'Getting here', icon: PlaneIcon },
  { kind: 'services', label: 'Services', icon: FileTextIcon },
  { kind: 'offices', label: 'Offices', icon: BuildingIcon },
];

/* -------------------------------------------------------------------------- */
/* Building the index                                                         */
/* -------------------------------------------------------------------------- */

const THING_TYPES: [RegExp, string][] = [
  [/\bisland\b|\bisla\b/, 'Island'],
  [/beach|baybay/, 'Beach'],
  [/falls/, 'Waterfall'],
  [/cave/, 'Cave'],
  [/church|cathedral|convent/, 'Church'],
  [/museum|museo/, 'Museum'],
  [/shrine|monument|marker|relics/, 'Heritage site'],
  [/coral|marine/, 'Marine sanctuary'],
  [
    /mangrove|katunggan|eco-park|forest|reforestation|park\b|garden/,
    'Nature spot',
  ],
  [/rocks?\b|stone/, 'Rock formation'],
  [/hill|mountain|point\b/, 'Viewpoint'],
  [/river|cruise/, 'River'],
  [/spring/, 'Spring'],
  [/village/, 'Village'],
  [/trek|mountaineering|adventure/, 'Adventure'],
];

const thingType = (name: string) =>
  THING_TYPES.find(([re]) => re.test(name.toLowerCase()))?.[1] ?? 'Attraction';

/** Real photos for named spots (see src/data/photos.ts). */
const THING_PHOTOS: Record<string, keyof typeof photos> = {
  'boracay island': 'boracay-1',
  'hinugtan white beach': 'buruanga-0',
  'museo it akean': 'museo-1',
  'kalibo cathedral': 'cathedral-0',
  'bakhawan eco park': 'bakhawan-0',
  'jawili falls': 'jawili-0',
  'pina village': 'pina-1',
  'kalibo sto nino ati atihan festival': 'atiatihan-0',
  'ibajay ati ati municipal and devotional fiesta': 'ibajay-2',
};

/** Lower-case, no accents or punctuation: "Piña-Village" → "pina village" */
export const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const firstSentences = (text: string, max = 190) => {
  const clean = cleanText(text).replace(/\s+/g, ' ');
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const stop = cut.lastIndexOf('. ');
  return stop > 80 ? cut.slice(0, stop + 1) : `${cut.replace(/\s+\S*$/, '')}…`;
};

const AREA_LABEL = { boracay: 'Boracay', mainland: 'Aklan mainland' };

interface Indexed {
  item: SearchItem;
  /** [normalized text, weight] per field */
  fields: [string, number][];
  all: string;
}

const indexed = (item: SearchItem, fields: [string, number][]): Indexed => {
  const norm = fields
    .filter(([t]) => t)
    .map(([t, w]) => [normalize(t), w] as [string, number]);
  return { item, fields: norm, all: norm.map(([t]) => t).join(' ') };
};

function buildIndex(): Indexed[] {
  const out: Indexed[] = [];
  programs.forEach(({ name, course, slug, town, mobile }, i) => {
    out.push(
      indexed(
        {
          id: `training-${i}`,
          kind: 'training',
          title: course,
          subtitle: `${name} · ${town}`,
          href: `${finder}/${slug}?q=${encodeURIComponent(course)}`,
        },
        [
          [course, 4],
          [name, 2],
          [town, 1],
          [mobile ? 'TESDA mobile training program' : 'TESDA training', 1],
        ]
      )
    );
  });

  const stays = accommodationsData as {
    name: string;
    address: string;
    area: 'boracay' | 'mainland';
    municipality?: string;
  }[];

  // Towns, things to do and festivals
  for (const town of municipalitiesData) {
    const townPhoto = municipalityPhotos[town.slug];
    const attractions = town.attractions.filter(a => a.name);
    const festivals = town.festivals.filter(f => f.name);
    const stayCount = stays.filter(
      s => s.municipality?.toLowerCase() === town.name.toLowerCase()
    ).length;

    const counts = [
      attractions.length &&
        `${attractions.length} thing${attractions.length === 1 ? '' : 's'} to do`,
      stayCount && `${stayCount} places to stay`,
    ].filter(Boolean);

    out.push(
      indexed(
        {
          id: `town-${town.slug}`,
          kind: 'towns',
          slug: town.slug,
          title: town.name,
          subtitle: ['Town in Aklan', ...counts].join(' · '),
          href: `/tourism/${town.slug}`,
          photo: townPhoto ? photos[townPhoto] : undefined,
        },
        [
          [town.name, 4],
          ['town municipality', 1],
        ]
      )
    );

    attractions.forEach((a, i) => {
      const name = titleCase(a.name as string);
      const type = thingType(name);
      const photoId = THING_PHOTOS[normalize(name)];
      out.push(
        indexed(
          {
            id: `thing-${town.slug}-${i}`,
            kind: 'things',
            title: name,
            subtitle: `${town.name} · ${type}`,
            type,
            townSlug: town.slug,
            townName: town.name,
            description: a.description
              ? firstSentences(a.description)
              : undefined,
            href: `/tourism/${town.slug}`,
            photo: photoId ? photos[photoId] : undefined,
          },
          [
            [name, 4],
            [town.name, 1],
            [type, 1],
          ]
        )
      );
    });

    festivals.forEach((f, i) => {
      const name = titleCase(f.name as string);
      const photoId = THING_PHOTOS[normalize(name)];
      out.push(
        indexed(
          {
            id: `festival-${town.slug}-${i}`,
            kind: 'things',
            title: name,
            subtitle: `${town.name} · Festival`,
            type: 'Festival',
            townSlug: town.slug,
            townName: town.name,
            description: f.description
              ? firstSentences(f.description)
              : undefined,
            href: `/tourism/${town.slug}`,
            photo: photoId ? photos[photoId] : undefined,
          },
          [
            [name, 4],
            [town.name, 1],
            ['festival', 1],
          ]
        )
      );
    });
  }

  // Places to stay
  stays.forEach((s, i) => {
    out.push(
      indexed(
        {
          id: `stay-${i}`,
          kind: 'stays',
          title: titleCase(s.name),
          subtitle: s.address.replace(/,\s*Aklan$/i, ''),
          area: s.area,
          href: `/tourism/accommodations/${s.area}`,
        },
        [
          [s.name, 4],
          [s.address, 1],
          [AREA_LABEL[s.area], 2],
          ['hotel resort stay accommodation', 0.5],
        ]
      )
    );
  });

  // Getting here: airports + the jetty port to Boracay
  const AIRPORT_PHOTOS: Record<string, keyof typeof photos> = {
    kalibo: 'klo-1',
    caticlan: 'malay-3',
  };
  for (const a of airportsData) {
    out.push(
      indexed(
        {
          id: `airport-${a.slug}`,
          kind: 'getting',
          title: `${'shortName' in a && a.shortName ? a.shortName : a.name} (${a.iata})`,
          subtitle:
            a.slug === 'caticlan'
              ? 'Closest airport to Boracay'
              : `Airport in ${a.municipality}`,
          href: `/tourism/getting-here/${a.slug}`,
          photo: AIRPORT_PHOTOS[a.slug]
            ? photos[AIRPORT_PHOTOS[a.slug]]
            : undefined,
        },
        [
          [a.name, 4],
          ['shortName' in a ? String(a.shortName ?? '') : '', 4],
          [`${a.iata} ${a.icao}`, 3],
          [a.municipality, 2],
          [
            a.slug === 'caticlan'
              ? 'boracay flights airport'
              : 'flights airport',
            1,
          ],
        ]
      )
    );
  }
  out.push(
    indexed(
      {
        id: 'jetty-caticlan',
        kind: 'getting',
        title: 'Caticlan Jetty Port',
        subtitle: 'Boats to Cagban Port, Boracay',
        href: '/tourism/getting-here',
        photo: photos['jetty-0'],
      },
      [
        ['Caticlan Jetty Port', 4],
        ['Boracay Cagban boat ferry Malay', 2],
      ]
    )
  );

  // Services
  for (const entry of getServiceEntries()) {
    out.push(
      indexed(
        {
          id: `service-${entry.slug}`,
          kind: 'services',
          title: entry.title,
          subtitle: [entry.office, entry.category.label]
            .filter(Boolean)
            .join(' · '),
          href: `/services/${entry.slug}`,
          entry,
        },
        [
          [entry.title, 4],
          [entry.listings.map(l => l.service).join(' '), 3],
          [entry.office ?? '', 2],
          [entry.category.label, 1],
          [entry.description ?? '', 0.5],
        ]
      )
    );
  }

  // Offices: provincial departments and municipal halls
  for (const d of departmentsData) {
    out.push(
      indexed(
        {
          id: `office-${d.slug}`,
          kind: 'offices',
          title: titleCase(d.office_name),
          subtitle: [d.address, d.trunkline?.[0]].filter(Boolean).join(' · '),
          href: `/government/departments/${d.slug}`,
        },
        [
          [d.office_name, 4],
          [d.department_head?.name ?? '', 1],
          ['provincial office department', 0.5],
        ]
      )
    );
  }
  for (const m of municipalOffices) {
    const town = titleCase(m.barangay_name);
    out.push(
      indexed(
        {
          id: `office-${m.slug}`,
          kind: 'offices',
          title: `Municipality of ${town}`,
          subtitle: [m.address, m.trunkline?.[0]].filter(Boolean).join(' · '),
          href: `/government/municipalities/${m.slug.replace(/^municipality-of-/, '')}`,
        },
        [
          [`Municipality of ${town}`, 4],
          ['municipal hall mayor office lgu', 1],
        ]
      )
    );
  }

  return out;
}

let index: Indexed[] | null = null;
const getIndex = () => (index ??= buildIndex());

/* -------------------------------------------------------------------------- */
/* Searching                                                                  */
/* -------------------------------------------------------------------------- */

const STOP_WORDS = new Set([
  'a',
  'an',
  'the',
  'of',
  'for',
  'to',
  'in',
  'on',
  'my',
  'and',
  'how',
  'get',
  'i',
  'at',
]);

/** Query words, without stop words; "permits" also matches "permit". */
export function tokenize(query: string) {
  return normalize(query)
    .split(' ')
    .filter(t => t.length > 1 && !STOP_WORDS.has(t))
    .map(t => (t.length > 4 && t.endsWith('s') ? t.slice(0, -1) : t));
}

/** Higher is better; 0 means "does not match every word". */
function scoreItem(entry: Indexed, tokens: string[]) {
  let total = 0;
  for (const token of tokens) {
    let best = 0;
    for (const [text, weight] of entry.fields) {
      const padded = ` ${text}`;
      if (padded.includes(` ${token}`)) best = Math.max(best, weight);
      else if (token.length >= 4 && text.includes(token))
        best = Math.max(best, weight * 0.5);
    }
    if (best === 0) return 0;
    total += best;
  }
  // Bonus when the whole query is the start of the title
  const title = entry.fields[0]?.[0] ?? '';
  if (title.startsWith(tokens.join(' '))) total += 2;
  return total;
}

export interface SearchHit {
  item: SearchItem;
  /** 0–1, higher is better */
  score: number;
}

export interface SiteSearchResult {
  query: string;
  hits: Record<SearchKind, SearchHit[]>;
  total: number;
  /** true when no exact matches were found and these are fuzzy guesses */
  fuzzy: boolean;
}

const emptyHits = (): Record<SearchKind, SearchHit[]> => ({
  things: [],
  stays: [],
  training: [],
  towns: [],
  getting: [],
  services: [],
  offices: [],
});

let fuse: Fuse<Indexed> | null = null;

/** Search everything. Results are grouped by kind, best first. */
export function searchSite(query: string): SiteSearchResult {
  const tokens = tokenize(query);
  const hits = emptyHits();
  if (tokens.length === 0) return { query, hits, total: 0, fuzzy: false };

  const all = getIndex();
  let fuzzy = false;
  let scored: SearchHit[] = [];

  for (const entry of all) {
    const s = scoreItem(entry, tokens);
    if (s > 0) {
      const max = tokens.length * 4 + 2;
      scored.push({ item: entry.item, score: Math.min(1, s / max) });
    }
  }

  if (scored.length === 0) {
    fuzzy = true;
    fuse ??= new Fuse(all, {
      keys: ['all'],
      threshold: 0.34,
      ignoreLocation: true,
      includeScore: true,
      minMatchCharLength: 3,
    });
    scored = fuse
      .search(tokens.join(' '), { limit: 60 })
      .map(r => ({ item: r.item.item, score: 1 - (r.score ?? 1) }));
  }

  // Prefix and fuzzy matches must not turn NC I into NC II or NC III.
  const qualification = ncLevel(query);
  if (qualification) {
    scored = scored.filter(
      ({ item }) =>
        item.kind !== 'training' || ncLevel(item.title) === qualification
    );
  }

  scored.sort(
    (a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title)
  );
  for (const hit of scored) hits[hit.item.kind].push(hit);

  return { query, hits, total: scored.length, fuzzy };
}

/** Services only, ranked: used by the Services page search box. */
export function searchServiceEntries(query: string): ServiceEntry[] {
  const result = searchSite(query);
  return result.hits.services.map(h => (h.item as ServiceItem).entry);
}

/** Places to stay near a town (Boracay counts for Malay's island spots). */
export function staysNear(townName: string, boracay = false) {
  const list = accommodationsData as { area: string; municipality?: string }[];
  return boracay
    ? list.filter(s => s.area === 'boracay').length
    : list.filter(s => s.municipality?.toLowerCase() === townName.toLowerCase())
        .length;
}

/** Counts used by the "Best match" card for a town. */
export function townFacts(slug: string) {
  const town = municipalitiesData.find(t => t.slug === slug);
  if (!town) return null;
  const airport = airportsData.find(a => a.municipalitySlug === slug);
  return {
    name: town.name,
    things: town.attractions.filter(a => a.name).length,
    festivals: town.festivals.filter(f => f.name).length,
    stays: staysNear(town.name),
    boracayStays: slug === 'malay' ? staysNear(town.name, true) : 0,
    airportSlug: airport?.slug,
  };
}
