import { expect, test } from 'vitest';

import geo from '@/data/geo/barangays.json';
import population from '@/data/statistics/population.json';
import { searchSite } from '@/components/search/siteSearch';
import { barangays, filterBarangays, csvRows } from './barangays';

test('all 327 PSGCs reconcile to the official town and provincial totals for all four censuses', () => {
  expect(barangays).toHaveLength(327);
  expect(new Set(barangays.map(b => b.code)).size).toBe(327);
  expect(barangays.filter(b => b.classification === 'Urban')).toHaveLength(24);
  expect(new Set(barangays.map(b => b.town)).size).toBe(17);
  for (const b of barangays) {
    expect(b.code).toMatch(/^06004\d{5}$/);
    expect(['Urban', 'Rural']).toContain(b.classification);
    for (const count of Object.values(b.population)) {
      expect(Number.isInteger(count) && count > 0).toBe(true);
    }
  }
  for (const town of [...population.barangays, population.municipality]) {
    const rows =
      'id' in town ? barangays.filter(b => b.town === town.id) : barangays;
    for (const year of [2010, 2015, 2020, 2024] as const) {
      expect(
        rows.reduce((n, b) => n + b.population[year], 0),
        town.name + ' ' + year
      ).toBe(town.history.find(h => h.year === year)?.population);
    }
  }
});
test('disambiguates repeated names and keeps town ranks independent of the filters', () => {
  expect(filterBarangays('poblacion', '', '')).toHaveLength(17);
  const [place] = filterBarangays('kalibo poblacion', 'kalibo', 'Urban');
  expect(place).toMatchObject({ code: '0600407013', rank: 2, townSize: 16 });
  expect(filterBarangays('Brgy. Poblacion Kalibo', '', '')).toEqual([place]);
  expect(filterBarangays('manoc manoc', 'malay', 'Urban')[0]).toMatchObject({
    code: '0600412010',
    rank: 1,
  });
  expect(filterBarangays('0600412010', 'kalibo', '')).toEqual([]);
  expect(csvRows([place])[1]).toContain('0600407013');
});
test('site search links names and full codes directly to distinct profiles', () => {
  for (const query of ['0600412010', 'Manoc-Manoc Malay']) {
    expect(searchSite(query).hits.barangays[0].item.href).toBe(
      '/statistics/barangays/0600412010'
    );
  }
});

test('every PSGC has exactly one nonempty local boundary', () => {
  expect(geo.features.map(f => f.properties.code).sort()).toEqual(
    barangays.map(b => b.code).sort()
  );
  for (const { geometry } of geo.features) {
    expect(['MultiPolygon', 'Polygon']).toContain(geometry.type);
    expect(geometry.coordinates.length).toBeGreaterThan(0);
  }
});
