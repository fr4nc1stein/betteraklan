import { expect, test } from 'vitest';

import { telHref, towns } from '@/pages/government/lib/directory';

import pins from '@/data/geo/facility-pins.json';
import health from '@/data/geo/health-facilities.json';

import { facilities, facilityById } from './facilities';
import { searchPlaces } from './places';

test('keeps all town halls and both September 2026 Aklan lists addressable once', () => {
  expect(towns).toHaveLength(17);
  for (const town of towns) {
    expect(facilityById('hall-' + town.slug)?.address).toBe(town.address);
    expect(health.some(f => f.town === town.slug)).toBe(true);
  }
  expect(new Set(facilities.map(f => f.id)).size).toBe(51);
  expect(facilities.filter(f => f.record)).toHaveLength(health.length);
  const range = (start: number, count: number) =>
    Array.from({ length: count }, (_, i) => start + i);
  expect(
    health
      .map(f => f.hospital)
      .filter(Boolean)
      .sort()
  ).toEqual(range(1123, 14));
  expect(
    health
      .map(f => f.yakap)
      .filter(Boolean)
      .sort()
  ).toEqual(range(2357, 25));
  expect(health.filter(f => f.yakap && f.hospital)).toHaveLength(5);
  for (const f of health)
    expect(telHref(f.phone)).toMatch(/^tel:\+63(36\d{7}|9\d{9})(,\d+)?$/);
});

test('every pin has a distinct source and a matching directory listing', () => {
  const sources = new Set<string>();
  for (const [id, pin] of Object.entries(pins)) {
    expect(facilityById(id)?.pin).toEqual(pin);
    if ('osm' in pin) expect(pin.osm).toMatch(/^(node|way|relation)\/\d+$/);
    sources.add('osm' in pin ? pin.osm : pin.webgis);
    expect(pin.lat).toBeGreaterThan(11.4);
    expect(pin.lat).toBeLessThan(12.1);
    expect(pin.lon).toBeGreaterThan(121.8);
    expect(pin.lon).toBeLessThan(122.6);
  }
  expect(sources.size).toBe(Object.keys(pins).length);
  expect(facilityById('hall-balete')?.pin).toBeUndefined();
  expect(facilityById('new-washington-3')?.pin).toBeUndefined();
  expect(facilityById('__proto__')).toBeUndefined();
});

test('distinguishes branches and searches by town, programme or acronym', () => {
  expect(searchPlaces('saint gabriel').map(h => h.meta)).toEqual([
    'Hospital or infirmary · Kalibo',
    'Hospital or infirmary · Malay',
  ]);
  expect(searchPlaces('kalibo yakap').map(h => h.id)).toContain(
    'facility-drstmh'
  );
  expect(searchPlaces('banga rhu')[0].id).toBe('facility-banga-rhu');
  expect(searchPlaces('nabas town hall')[0].id).toBe('facility-hall-nabas');
});
