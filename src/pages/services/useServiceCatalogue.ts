import { useEffect, useMemo, useState } from 'react';
import {
  parseAsArrayOf,
  parseAsString,
  parseAsStringLiteral,
  useQueryState,
} from 'nuqs';

import { searchServiceEntries } from '@/components/search/siteSearch';
import type { ModeFilter, SourceFilter } from './components/ServiceFilters';
import {
  classificationRank,
  findCategory,
  getServiceEntries,
  ServiceEntry,
} from './serviceModel';

export const PAGE_SIZE = 10;
export const SORTS = ['relevance', 'az', 'za', 'quickest'] as const;
export type Sort = (typeof SORTS)[number];

const matchesMode = (e: ServiceEntry, modes: ModeFilter[]) =>
  modes.length === 0 ||
  modes.some(m =>
    m === 'online'
      ? e.mode === 'online' || e.mode === 'both'
      : e.mode === 'walk-in' || e.mode === 'both'
  );

const matchesSource = (e: ServiceEntry, sources: SourceFilter[]) =>
  sources.length === 0 ||
  sources.includes(e.official ? 'official' : 'community');

/** Keep service filters, search and paging in sync with the URL. */
export function useServiceCatalogue() {
  /* URL state: ?search=…&category=…&mode=…&source=…&sort=… */
  const [search, setSearch] = useQueryState(
    'search',
    parseAsString.withDefault('').withOptions({ throttleMs: 300 })
  );
  const [categoryParam, setCategoryParam] = useQueryState('category');
  const [modes, setModes] = useQueryState(
    'mode',
    parseAsArrayOf(
      parseAsStringLiteral(['walk-in', 'online'] as const)
    ).withDefault([])
  );
  const [sourceParam, setSources] = useQueryState(
    'source',
    parseAsArrayOf(
      parseAsStringLiteral(['official', 'community', 'aklan-2026'] as const)
    ).withDefault([])
  );
  const charterOnly = sourceParam.includes('aklan-2026');
  const sources = useMemo(
    () => sourceParam.filter((s): s is SourceFilter => s !== 'aklan-2026'),
    [sourceParam]
  );
  const [audience, setAudience] = useQueryState(
    'audience',
    parseAsStringLiteral(['public', 'internal', 'all'] as const).withDefault(
      'all'
    )
  );
  const [office, setOffice] = useQueryState('office');
  const [sortParam, setSortParam] = useQueryState(
    'sort',
    parseAsStringLiteral(SORTS)
  );

  const category = findCategory(categoryParam)?.slug ?? 'all';
  const query = search.trim();
  const sort: Sort = sortParam ?? (query ? 'relevance' : 'az');

  const allEntries = useMemo(
    () =>
      charterOnly
        ? getServiceEntries('all').filter(e => e.audience)
        : getServiceEntries(),
    [charterOnly]
  );
  const offices = useMemo(
    () =>
      !charterOnly
        ? []
        : Array.from(
            new Set(
              allEntries.map(e => e.office).filter((o): o is string => !!o)
            )
          ).sort(),
    [allEntries, charterOnly]
  );

  const selectedOffice = office && offices.includes(office) ? office : null;

  /* Search first, then mode/source; categories are counted on what is left */
  const searched = useMemo(
    () =>
      query
        ? searchServiceEntries(query, charterOnly ? 'charter' : 'public')
        : allEntries,
    [query, allEntries, charterOnly]
  );
  const narrowed = useMemo(
    () =>
      searched.filter(e => {
        if (!charterOnly)
          return matchesMode(e, modes) && matchesSource(e, sources);
        const scope = e.audience;
        return (
          (!selectedOffice || e.office === selectedOffice) &&
          (audience === 'all' ||
            scope === 'mixed' ||
            scope === (audience === 'public' ? 'external' : 'internal'))
        );
      }),
    [searched, modes, sources, charterOnly, selectedOffice, audience]
  );
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: narrowed.length };
    for (const e of narrowed)
      c[e.category.slug] = (c[e.category.slug] ?? 0) + 1;
    return c;
  }, [narrowed]);

  const results = useMemo(() => {
    const list =
      category === 'all'
        ? [...narrowed]
        : narrowed.filter(e => e.category.slug === category);
    if (sort === 'az') list.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === 'za') list.sort((a, b) => b.title.localeCompare(a.title));
    if (sort === 'quickest')
      list.sort(
        (a, b) =>
          classificationRank(a.classification) -
            classificationRank(b.classification) ||
          a.title.localeCompare(b.title)
      );
    return list;
  }, [narrowed, category, sort]);

  /* Load more instead of pages */
  const [visible, setVisible] = useState(PAGE_SIZE);
  const filterKey = [
    query,
    category,
    modes.join(),
    sourceParam.join(),
    sort,
    audience,
    office,
  ].join('|');
  useEffect(() => setVisible(PAGE_SIZE), [filterKey]);
  const shown = results.slice(0, visible);

  const clearFilters = () => {
    setCategoryParam(null);
    setModes(null);
    if (!charterOnly) setSources(null);
    setAudience(null);
    setOffice(null);
  };
  const clearAll = () => {
    clearFilters();
    setSearch(null);
  };

  const filterProps = {
    charterOnly,
    category,
    modes,
    sources,
    counts,
    onCategory: (slug: string) =>
      setCategoryParam(slug === 'all' ? null : slug),
    onModes: (m: ModeFilter[]) => setModes(m.length ? m : null),
    onSources: (s: SourceFilter[]) => setSources(s.length ? s : null),
    onClear: clearFilters,
  };

  const categoryInfo = findCategory(category);

  return {
    search,
    setSearch,
    category,
    categoryInfo,
    query,
    sort,
    setSortParam,
    allEntries,
    charterOnly,
    charterFilters: {
      offices,
      selectedOffice,
      audience,
      onOffice: setOffice,
      onAudience: setAudience,
    },
    filterProps,
    results,
    shown,
    clearAll,
    loadMore: () => setVisible(v => v + PAGE_SIZE),
  };
}
