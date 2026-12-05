import pins from '@/data/geo/facility-pins.json';
import health from '@/data/geo/health-facilities.json';
import { towns, type Town } from '@/pages/government/lib/directory';

type Pin = (typeof pins)[keyof typeof pins];
type HealthRecord = (typeof health)[number];

export interface Facility {
  id: string;
  layer: 'townHalls' | 'health';
  name: string;
  town: Town;
  address: string;
  phone?: string;
  pin?: Pin;
  record?: HealthRecord;
}

const locations = new Map<string, Pin>(Object.entries(pins));

/** Join by municipality and stable ID. Missing coordinates stay absent. */
export const facilities: Facility[] = towns.flatMap(town => {
  const id = 'hall-' + town.slug;
  const hall: Facility = {
    id,
    name: town.name + ' Municipal Hall',
    town,
    layer: 'townHalls',
    phone: town.phones[0],
    address: town.address ?? town.name,
    pin: locations.get(id),
  };
  const clinics: Facility[] = health
    .filter(r => r.town === town.slug)
    .map(record => ({
      id: record.id,
      town,
      layer: 'health',
      name: record.name,
      address: [record.address, town.name, 'Aklan'].filter(Boolean).join(', '),
      phone: record.phone,
      pin: locations.get(record.id),
      record,
    }));
  return [hall, ...clinics];
});

/** Only accept links to known facilities. */
export const facilityById = (id: string | null) =>
  facilities.find(f => f.id === id);

/** Display the facility type separately from the programme it participates in. */
export function facilityType(f: Facility) {
  if (!f.record) return 'Town hall';
  return f.record.hospital ? 'Hospital or infirmary' : 'Health centre';
}

/** Shared keywords for the map and site search. */
export function facilityKeywords(f: Facility) {
  const r = f.record;
  return [
    f.name,
    f.address,
    f.town.name,
    facilityType(f),
    r?.yakap && 'YAKAP',
    r?.hospital && (r.private ? 'private' : 'government'),
    r?.id === 'drstmh' && 'DRSTMH',
    r?.name.includes('Rural Health Unit') && 'RHU',
  ]
    .filter(Boolean)
    .join(' ');
}
