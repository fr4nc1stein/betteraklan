import census from '@/data/statistics/barangays.json';

/** Stable codes distinguish barangays that share a name across municipalities. */
export const basePath = '/statistics/barangays';
export const years = [2010, 2015, 2020, 2024] as const;

const slug = (town: string) => town.toLowerCase().replace(/ /g, '-');
export const municipalities = [...new Set(census.map(b => b.municipality))].map(
  name => ({ name, slug: slug(name) })
);

/** Rank against the entire town, including ties, before applying any filter. */
export const barangays = census.map(b => {
  const peers = census.filter(p => p.municipality === b.municipality);
  return {
    ...b,
    town: slug(b.municipality),
    rank: 1 + peers.filter(p => p.population[2024] > b.population[2024]).length,
    change: (b.population[2024] - b.population[2020]) / b.population[2020],
  };
});
export type Barangay = (typeof barangays)[number];
export const byCode = new Map(barangays.map(b => [b.code, b]));

const words = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Match all words in any order, including a municipality or a PSGC code. */
export function filterBarangays(
  query: string,
  town: string,
  classification: string
) {
  const tokens = words(query).split(' ');
  return barangays.filter(b => {
    if (
      (town && b.town !== town) ||
      (classification && b.classification !== classification)
    )
      return false;
    const haystack = words([b.name, b.municipality, b.code].join(' '));
    return tokens.every(t => haystack.includes(t));
  });
}

/** Only official values go into downloads, never the visitor's search string. */
export function csvRows(rows: Barangay[]) {
  return [
    [
      'PSGC',
      'Barangay',
      'Municipality',
      'Classification',
      ...years.map(String),
      '2024 town rank',
      'Change 2020-2024 (%)',
    ],
    ...rows.map(b => [
      b.code,
      b.name,
      b.municipality,
      b.classification,
      ...years.map(y => b.population[y]),
      b.rank,
      (b.change * 100).toFixed(2),
    ]),
  ];
}
