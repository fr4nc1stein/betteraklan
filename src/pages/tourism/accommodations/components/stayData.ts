import accommodationsData from '@/data/tourism/accommodations.json';
import type { Accommodation, GeocodePrecision } from '@/types/tourism';

export type Area = 'boracay' | 'mainland';

export const AREAS: Area[] = ['boracay', 'mainland'];

export const AREA_LABEL: Record<Area, string> = {
  boracay: 'Boracay Island',
  mainland: 'Mainland Aklan',
};

/** "434 places on Boracay" */
export const AREA_SHORT: Record<Area, string> = {
  boracay: 'on Boracay',
  mainland: 'on mainland Aklan',
};

export const AREA_CENTER: Record<Area, [number, number]> = {
  boracay: [11.965, 121.925],
  mainland: [11.75, 122.2],
};

export const AREA_ZOOM: Record<Area, number> = {
  boracay: 14,
  mainland: 10,
};

export const SOURCE_URL = 'https://aklan.gov.ph/tourism/accommodation/';

export type PinFilter = 'any' | 'exact' | 'approximate';
export type SortKey = 'az' | 'za' | 'exact-first';

export const PIN_OPTIONS: { value: PinFilter; label: string }[] = [
  { value: 'any', label: 'Any accuracy' },
  { value: 'exact', label: 'Exact' },
  { value: 'approximate', label: 'Approximate' },
];

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'az', label: 'A–Z' },
  { value: 'za', label: 'Z–A' },
  { value: 'exact-first', label: 'Exact pins first' },
];

export interface Stay {
  id: number;
  name: string;
  /** Address without the trailing ", Aklan" */
  address: string;
  /** Full published address, for copying */
  fullAddress: string;
  area: Area;
  /** Boracay: barangay (Balabag, Manoc-Manoc, Yapak). Mainland: town. */
  group: string | null;
  /** Finer locality used for the chips: Station 1, Bolabog, Kalibo … */
  locality: string | null;
  lat: number | null;
  lon: number | null;
  precision: GeocodePrecision;
}

/** Named sitios on Boracay that people actually use to find a place. */
const BORACAY_SITIOS = [
  'Bolabog',
  'Bulabog',
  'Manggayad',
  'Angol',
  'Diniwid',
  'Ambulong',
  'Cagban',
  'Tambisaan',
  'Bantud',
  'Sinagpa',
  'Pinaungon',
  'Tulubhan',
  'Cabanbanan',
  'Ilig-Iligan',
  'Lapus-Lapus',
];

function boracayBarangay(address: string): string | null {
  const a = address.toLowerCase();
  if (/manoc-?\s?manoc/.test(a)) return 'Manoc-Manoc';
  if (a.includes('yapak')) return 'Yapak';
  if (a.includes('balabag')) return 'Balabag';
  return null;
}

function boracayLocality(address: string, barangay: string | null) {
  const station = address.match(/station\s*(\d)/i);
  if (station) return `Station ${station[1]}`;
  const lower = address.toLowerCase();
  const sitio = BORACAY_SITIOS.find(s => lower.includes(s.toLowerCase()));
  if (sitio) return sitio === 'Bulabog' ? 'Bolabog' : sitio;
  // Yapak (north end: Newcoast, Hagdan, Punta Bunga) reads as one area.
  if (barangay === 'Yapak') return 'Yapak';
  return barangay ? `${barangay} (other)` : null;
}

const SMALL_WORDS = new Set(['and', 'of', 'the', 'de', 'del', 'by']);

/** Mainland names are published in capitals; show them in title case. */
export function displayName(name: string): string {
  const letters = name.replace(/[^A-Za-z]/g, '');
  if (!letters || letters !== letters.toUpperCase()) return name.trim();
  return name
    .trim()
    .toLowerCase()
    .replace(/’/g, "'")
    .split(/\s+/)
    .map((word, i) =>
      i > 0 && SMALL_WORDS.has(word)
        ? word
        : word.replace(/(^|[-(&/])([a-z])/g, (_, p, c) => p + c.toUpperCase())
    )
    .join(' ')
    .replace(/\bInc\b\.?/g, 'Inc.');
}

function shortAddress(address: string) {
  return address.replace(/,?\s*Aklan\s*$/i, '').trim();
}

export const allStays: Stay[] = (accommodationsData as Accommodation[]).map(
  (a, id) => {
    const group =
      a.area === 'boracay' ? boracayBarangay(a.address) : a.municipality;
    // A town-level pin for a Boracay address lands in Malay town on the
    // mainland, which is worse than no pin at all.
    const offIsland =
      a.area === 'boracay' && a.geocodePrecision === 'municipality';
    return {
      id,
      name: displayName(a.name),
      address: shortAddress(a.address),
      fullAddress: a.address,
      area: a.area,
      group,
      locality:
        a.area === 'boracay' ? boracayLocality(a.address, group) : group,
      lat: offIsland ? null : a.lat,
      lon: offIsland ? null : a.lon,
      precision: offIsland ? 'failed' : a.geocodePrecision,
    };
  }
);

export const areaCounts: Record<Area, number> = {
  boracay: allStays.filter(s => s.area === 'boracay').length,
  mainland: allStays.filter(s => s.area === 'mainland').length,
};

export const hasPin = (s: Stay): s is Stay & { lat: number; lon: number } =>
  s.lat != null && s.lon != null && s.precision !== 'failed';

export const isExact = (s: Stay) => hasPin(s) && s.precision === 'exact';

/** Count items per key, sorted by count (desc) then name. */
export function countBy(
  items: Stay[],
  key: (s: Stay) => string | null
): { value: string; count: number }[] {
  const map = new Map<string, number>();
  items.forEach(s => {
    const k = key(s);
    if (k) map.set(k, (map.get(k) ?? 0) + 1);
  });
  return [...map.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}

/** OpenStreetMap route planner with the place as destination. */
export const directionsUrl = (lat: number, lon: number) =>
  `https://www.openstreetmap.org/directions?route=%3B${lat}%2C${lon}#map=17/${lat}/${lon}`;
