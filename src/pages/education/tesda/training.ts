import providers from '@/data/tesda/providers.json';

export { default as snapshot } from '@/data/tesda/snapshot.json';
export { providers };
export const finder = '/education/tesda';
const registry = 'https://tesda.gov.ph/Tvi/Result?SearchCourse=&SearchIns=';

/** Provider names are the searchable identifiers in the public registry. */
export const verifyUrl = (name = '') =>
  registry + encodeURIComponent(name) + '&SearchLoc=Aklan';

/** Extract an explicit National Certificate level from a title or search query. */
export const ncLevel = (text: string) =>
  text
    .match(/\bNC\s+(IV|III|II|I)\b/i)?.[0]
    .toUpperCase()
    .replace(/\s+/g, ' ');

/** Only TESDA's explicit MTP prefix indicates mobile training in this snapshot. */
export const isMobileTraining = (course: string) => /^MTP-/.test(course);

export const programs = providers
  .flatMap(({ name, slug, listings }) =>
    listings.flatMap(({ courses, ...location }) =>
      courses.map(course => ({
        name,
        slug,
        ...location,
        course,
        mobile: isMobileTraining(course),
        level: ncLevel(course) ?? 'Other',
      }))
    )
  )
  .sort(
    (a, b) => a.course.localeCompare(b.course) || a.name.localeCompare(b.name)
  );

export type Program = (typeof programs)[number];
export const towns = [...new Set(programs.map(p => p.town))].sort();
export const levels = [...new Set(programs.map(p => p.level))].sort();

const words = (text: string) =>
  text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/** Match tokens across fields, keeping NC II distinct from NC III. */
export function filterPrograms(params: URLSearchParams) {
  const query = words(params.get('q') ?? '');
  const town = params.get('town');
  const level = params.get('level');
  const mobile = params.get('mobile') === '1';
  return programs.filter(p => {
    if (
      (town && towns.includes(town) && town !== p.town) ||
      (level && levels.includes(level) && level !== p.level) ||
      (mobile && !p.mobile)
    )
      return false;
    const terms = words(
      [
        p.name,
        p.course,
        p.town,
        p.mobile ? 'Mobile Training Program' : '',
      ].join(' ')
    );
    return query.every(q =>
      terms.some(t => (/^(i{1,3}|iv)$/.test(q) ? t === q : t.startsWith(q)))
    );
  });
}
