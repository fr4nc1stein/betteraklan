/**
 * Everything the Aklan map shows, assembled from the site's own data files:
 * town outlines and centres (src/data/geo), tourist spots and places to stay
 * (src/data/tourism), airports (src/data/airports.json), population
 * (src/data/statistics/population.json) and photos (src/data/photos.ts).
 */
import type { FeatureCollection } from 'geojson';

import airportsData from '@/data/airports.json';
import municipalityCentroids from '@/data/geo/municipality-centroids.json';
import municipalitiesBoundaries from '@/data/geo/municipalities-boundaries.json';
import { Photo, PhotoId, municipalityPhotos, photos } from '@/data/photos';
import populationData from '@/data/statistics/population.json';
import accommodationsData from '@/data/tourism/accommodations.json';
import featuredSpots from '@/data/tourism/resorts.json';
import type { Accommodation, FeaturedAttraction } from '@/types/tourism';

import {
  facilities,
  facilityKeywords,
  facilityType,
  type Facility,
} from './facilities';

export const boundaries = municipalitiesBoundaries as FeatureCollection;

/* -------------------------------------------------------------------------- */
/* Towns                                                                      */
/* -------------------------------------------------------------------------- */

export interface Town {
  slug: string;
  name: string;
  lat: number;
  lon: number;
  population?: number;
  populationYear?: number;
  photo?: Photo;
}

const latestYear =
  populationData.municipality.history[
    populationData.municipality.history.length - 1
  ].year;

export const towns: Town[] = (
  municipalityCentroids as {
    slug: string;
    name: string;
    lat: number;
    lon: number;
  }[]
)
  .map(c => {
    const pop = populationData.barangays.find(b => b.id === c.slug);
    const photoId = municipalityPhotos[c.slug] as PhotoId | undefined;
    return {
      ...c,
      population: pop?.history.find(h => h.year === latestYear)?.population,
      populationYear: pop ? latestYear : undefined,
      photo: photoId ? photos[photoId] : undefined,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

export const townBySlug = (slug?: string | null) =>
  slug ? towns.find(t => t.slug === slug) : undefined;

/** "Municipality of New Washington", "new_washington" → "new-washington" */
export const normaliseTownSlug = (raw: string) =>
  raw
    .trim()
    .toLowerCase()
    .replace(/^municipality[-_ ]of[-_ ]/, '')
    .replace(/[\s_]+/g, '-');

/** Find which town an address belongs to ("Caticlan, Malay, Aklan" → Malay). */
const townFromAddress = (address: string) => {
  const lower = address.toLowerCase();
  // Longest names first so "New Washington" wins over shorter matches.
  return [...towns]
    .sort((a, b) => b.name.length - a.name.length)
    .find(t => lower.includes(t.name.toLowerCase()));
};

/* -------------------------------------------------------------------------- */
/* Tourist spots                                                              */
/* -------------------------------------------------------------------------- */

export interface Spot {
  id: number;
  name: string;
  lat: number;
  lon: number;
  notes: string;
  town?: Town;
  photo?: Photo;
}

/** Photos that show the spot itself (only exact matches). */
const SPOT_PHOTOS: Record<string, PhotoId> = {
  'Boracay Island': 'boracay-1',
  'Ati-Atihan Festival Grounds': 'atiatihan-0',
  'Jawili Falls': 'jawili-0',
  'Bakhawan Eco-Park (Mangrove Forest)': 'bakhawan-0',
  'Makato Heritage Church': 'makato-0',
};

export const spots: Spot[] = (featuredSpots as FeaturedAttraction[])
  .filter(s => s.found && s.latitude && s.longitude)
  .map(s => ({
    id: s.id,
    name: s.name,
    lat: s.latitude,
    lon: s.longitude,
    notes: s.notes,
    town: townFromAddress(s.address),
    photo: SPOT_PHOTOS[s.name] ? photos[SPOT_PHOTOS[s.name]] : undefined,
  }));

/* -------------------------------------------------------------------------- */
/* Airports                                                                   */
/* -------------------------------------------------------------------------- */

export interface Airport {
  slug: string;
  name: string;
  shortName?: string;
  iata: string;
  lat: number;
  lon: number;
  town?: Town;
  photo?: Photo;
}

const AIRPORT_PHOTOS: Record<string, PhotoId> = {
  kalibo: 'klo-1',
  caticlan: 'malay-3',
};

export const airports: Airport[] = airportsData.map(a => ({
  slug: a.slug,
  name: a.name,
  shortName: 'shortName' in a ? (a.shortName as string) : undefined,
  iata: a.iata,
  lat: a.latitude,
  lon: a.longitude,
  town: townBySlug(a.municipalitySlug),
  photo: AIRPORT_PHOTOS[a.slug] ? photos[AIRPORT_PHOTOS[a.slug]] : undefined,
}));

/* -------------------------------------------------------------------------- */
/* Places to stay                                                             */
/* -------------------------------------------------------------------------- */

export type MappableStay = Accommodation & { lat: number; lon: number };

export interface StayGroup {
  key: string;
  lat: number;
  lon: number;
  items: MappableStay[];
}

export const stays: MappableStay[] = (
  accommodationsData as Accommodation[]
).filter((a): a is MappableStay => a.lat !== null && a.lon !== null);

/**
 * Many published addresses only name a barangay, so several establishments
 * share one point. Group them into one pin with a list instead of pretending
 * to know where each one is (same approach as Tourism › Accommodations).
 */
export const stayGroups: StayGroup[] = (() => {
  const groups = new Map<string, StayGroup>();
  for (const s of stays) {
    const key = `${s.lat},${s.lon}`;
    const g = groups.get(key);
    if (g) g.items.push(s);
    else groups.set(key, { key, lat: s.lat, lon: s.lon, items: [s] });
  }
  return [...groups.values()];
})();

export const stayGroupOf = (stay: MappableStay) =>
  stayGroups.find(g => g.key === `${stay.lat},${stay.lon}`);

/* -------------------------------------------------------------------------- */
/* Search                                                                     */
/* -------------------------------------------------------------------------- */

export type Selection =
  | { kind: 'facility'; place: Facility }
  | { kind: 'town'; slug: string }
  | { kind: 'spot'; id: number }
  | { kind: 'airport'; slug: string }
  | { kind: 'stay'; key: string }
  | { kind: 'point'; lat: number; lon: number; label: string };

export interface SearchHit {
  id: string;
  label: string;
  meta: string;
  selection: Selection;
}

const searchIndex: (SearchHit & { haystack: string })[] = [
  ...towns.map(t => ({
    id: `town-${t.slug}`,
    label: t.name,
    meta: 'Town',
    selection: { kind: 'town', slug: t.slug } as Selection,
    haystack: `${t.name} town municipality`.toLowerCase(),
  })),
  ...facilities.map(place => ({
    id: 'facility-' + place.id,
    label: place.name,
    meta: [facilityType(place), place.town.name, !place.pin && 'No pin']
      .filter(Boolean)
      .join(' · '),
    selection: { kind: 'facility', place } as Selection,
    haystack: facilityKeywords(place).toLowerCase(),
  })),
  ...spots.map(s => ({
    id: `spot-${s.id}`,
    label: s.name,
    meta: `Tourist spot${s.town ? ` · ${s.town.name}` : ''}`,
    selection: { kind: 'spot', id: s.id } as Selection,
    haystack: `${s.name} ${s.town?.name ?? ''} ${s.notes}`.toLowerCase(),
  })),
  ...airports.map(a => ({
    id: `airport-${a.slug}`,
    label: a.shortName ?? a.name,
    meta: `Airport (${a.iata})${a.town ? ` · ${a.town.name}` : ''}`,
    selection: { kind: 'airport', slug: a.slug } as Selection,
    haystack:
      `${a.name} ${a.shortName ?? ''} ${a.iata} airport ${a.town?.name ?? ''}`.toLowerCase(),
  })),
  ...stays.map((s, i) => ({
    id: `stay-${i}`,
    label: s.name,
    meta: `Place to stay${s.municipality ? ` · ${s.municipality}` : ''}`,
    selection: { kind: 'stay', key: `${s.lat},${s.lon}` } as Selection,
    haystack: `${s.name} ${s.address}`.toLowerCase(),
  })),
];

/** Towns first, then facilities, spots, airports and places to stay. */
export const searchPlaces = (query: string, limit = 8): SearchHit[] => {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const words = q.split(/\s+/);
  const hits = searchIndex.filter(h =>
    words.every(w => h.haystack.includes(w))
  );
  // Names that start with the query rank above other matches.
  hits.sort(
    (a, b) =>
      Number(!a.label.toLowerCase().startsWith(q)) -
      Number(!b.label.toLowerCase().startsWith(q))
  );
  return hits.slice(0, limit);
};

export const selectionKey = (s: Selection | null) => {
  if (!s) return '';
  switch (s.kind) {
    case 'facility':
      return 'facility-' + s.place.id;
    case 'town':
      return `town-${s.slug}`;
    case 'spot':
      return `spot-${s.id}`;
    case 'airport':
      return `airport-${s.slug}`;
    case 'stay':
      return `stay-${s.key}`;
    case 'point':
      return `point-${s.lat},${s.lon}`;
  }
};
