import { useEffect, useMemo, useRef, useState } from 'react';

import {
  parseAsArrayOf,
  parseAsString,
  parseAsStringLiteral,
  useQueryState,
} from 'nuqs';

import { ChevronDownIcon, SearchXIcon } from 'lucide-react';

import { SEO } from '@/components/layout/SEO';
import { PopularSearches, SearchField } from '@/components/search';
import { searchServiceEntries } from '@/components/search/siteSearch';
import {
  buttonPrimary,
  buttonSecondary,
  IconTile,
  PageHead,
} from '@/components/site';

import { CannotFindIt } from './components/CannotFindIt';
import {
  ModeFilter,
  ServiceFilterBar,
  ServiceFilterSidebar,
  SourceFilter,
} from './components/ServiceFilters';
import { ServiceResult } from './components/ServiceResult';
import {
  findCategory,
  getServiceEntries,
  ServiceEntry,
  suggestServiceUrl,
  timeWeight,
} from './serviceModel';

const PAGE_SIZE = 10;

const POPULAR = [
  'Birth certificate',
  'Business permit',
  'Marriage license',
  'Medical assistance',
  'Scholarships',
];

const SORTS = ['relevance', 'az', 'za', 'quickest'] as const;
type Sort = (typeof SORTS)[number];

const SORT_LABELS: Record<Sort, string> = {
  relevance: 'Best match',
  az: 'A–Z',
  za: 'Z–A',
  quickest: 'Quickest first',
};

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

export default function ServicesPage() {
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
  const [sources, setSources] = useQueryState(
    'source',
    parseAsArrayOf(
      parseAsStringLiteral(['official', 'community'] as const)
    ).withDefault([])
  );
  const [sortParam, setSortParam] = useQueryState(
    'sort',
    parseAsStringLiteral(SORTS)
  );

  const category = findCategory(categoryParam)?.slug ?? 'all';
  const query = search.trim();
  const sort: Sort = sortParam ?? (query ? 'relevance' : 'az');

  const allEntries = getServiceEntries();

  /* Search first, then mode/source; categories are counted on what is left */
  const searched = useMemo(
    () => (query ? searchServiceEntries(query) : allEntries),
    [query, allEntries]
  );
  const narrowed = useMemo(
    () =>
      searched.filter(e => matchesMode(e, modes) && matchesSource(e, sources)),
    [searched, modes, sources]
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
          timeWeight(a.classification) - timeWeight(b.classification) ||
          a.title.localeCompare(b.title)
      );
    return list;
  }, [narrowed, category, sort]);

  /* Load more instead of pages */
  const [visible, setVisible] = useState(PAGE_SIZE);
  const filterKey = [query, category, modes.join(), sources.join(), sort].join(
    '|'
  );
  useEffect(() => setVisible(PAGE_SIZE), [filterKey]);
  const shown = results.slice(0, visible);

  const resultsRef = useRef<HTMLDivElement>(null);
  const scrollToResults = () => {
    if (window.matchMedia('(max-width: 1023px)').matches) {
      resultsRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  const clearFilters = () => {
    setCategoryParam(null);
    setModes(null);
    setSources(null);
  };
  const clearAll = () => {
    clearFilters();
    setSearch(null);
  };

  const filterProps = {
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
  const heading = categoryInfo ? categoryInfo.label : 'Government services';
  const description = categoryInfo
    ? `${allEntries.filter(e => e.category.slug === category).length} services about ${categoryInfo.label.toLowerCase()} from the Province and the municipalities of Aklan: what you need, where to go and how long it takes.`
    : `${allEntries.length} services from the Province and the municipalities of Aklan: what you need, where to go and how long it takes.`;

  return (
    <>
      <SEO
        title={
          categoryInfo
            ? `${categoryInfo.label} Services in Aklan`
            : 'Aklan Government Services: Permits, Records & Aid'
        }
        description={`${allEntries.length} government services in Aklan: what you need, where to go and how long it takes.`}
        keywords={[
          'Aklan services',
          'permits',
          'certificates',
          'citizen charter',
        ]}
      />

      <div className='bg-ba-surface'>
        <PageHead
          breadcrumbs={
            categoryInfo
              ? [
                  { label: 'Services', href: '/services' },
                  { label: categoryInfo.label },
                ]
              : [{ label: 'Services' }]
          }
          title={heading}
          description={description}
          className='md:pb-8'
        >
          <div className='flex max-w-[900px] flex-col gap-4 md:gap-[18px]'>
            <SearchField
              value={search}
              onChange={v => setSearch(v || null)}
              onSubmit={scrollToResults}
              label='Search services'
              placeholder='Search services, e.g. “birth certificate” or “business permit”'
            />
            <PopularSearches
              items={POPULAR}
              current={query}
              onPick={term => {
                setSearch(term);
                scrollToResults();
              }}
            />
          </div>
        </PageHead>
      </div>

      <div className='ba-container grid grid-cols-1 gap-6 pt-6 pb-16 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8 lg:pt-8 lg:pb-[72px]'>
        <aside className='hidden lg:block' aria-label='Filters'>
          <ServiceFilterSidebar {...filterProps} />
        </aside>
        <div className='lg:hidden'>
          <ServiceFilterBar {...filterProps} />
        </div>

        <section
          ref={resultsRef}
          aria-labelledby='services-results-heading'
          className='flex scroll-mt-24 flex-col gap-3.5'
        >
          <div className='flex items-center justify-between gap-4'>
            <h2
              id='services-results-heading'
              className='text-[18px] font-bold text-ba-ink'
              aria-live='polite'
            >
              {results.length} {results.length === 1 ? 'service' : 'services'}
              {query && (
                <span className='font-medium text-ba-muted'>
                  {' '}
                  for “{query}”
                </span>
              )}
            </h2>
            <label className='relative inline-flex shrink-0 items-center'>
              <span className='sr-only'>Sort services</span>
              <select
                value={sort}
                onChange={e => setSortParam(e.target.value as Sort)}
                className='appearance-none rounded-[10px] border border-ba-line bg-white py-[9px] pr-9 pl-3 text-[14px] font-semibold text-ba-ink hover:bg-ba-surface focus-visible:ring-2 focus-visible:ring-ba-blue focus-visible:outline-none'
              >
                {SORTS.filter(s => s !== 'relevance' || query).map(s => (
                  <option key={s} value={s}>
                    Sort: {SORT_LABELS[s]}
                  </option>
                ))}
              </select>
              <ChevronDownIcon
                className='pointer-events-none absolute right-3 size-4 text-ba-muted'
                aria-hidden='true'
              />
            </label>
          </div>

          {results.length === 0 ? (
            <div className='flex flex-col items-start gap-4 rounded-2xl border border-dashed border-ba-line bg-white p-6 md:flex-row md:items-center md:p-7'>
              <IconTile icon={SearchXIcon} />
              <div className='flex min-w-0 flex-1 flex-col gap-1'>
                <p className='text-[17px] font-bold text-ba-ink'>
                  Not listed yet{query ? `: “${query}”` : ''}
                </p>
                <p className='text-[14px] leading-[21px] text-ba-muted'>
                  We could not find a service that matches. Try fewer words or
                  another category, or help us add it so the next person finds
                  it.
                </p>
              </div>
              <div className='flex flex-wrap gap-2'>
                <a
                  href={suggestServiceUrl(query || undefined)}
                  target='_blank'
                  rel='noreferrer'
                  className={buttonPrimary}
                >
                  Add it
                </a>
                <button
                  type='button'
                  onClick={clearAll}
                  className={buttonSecondary}
                >
                  Clear search
                </button>
              </div>
            </div>
          ) : (
            <>
              <ul className='flex flex-col gap-3.5'>
                {shown.map(entry => (
                  <li key={entry.slug}>
                    <ServiceResult entry={entry} />
                  </li>
                ))}
              </ul>

              <div className='flex flex-col items-center gap-3 pt-2 sm:flex-row sm:justify-between'>
                <p className='text-[14px] text-ba-muted'>
                  Showing {shown.length} of {results.length}
                </p>
                {shown.length < results.length && (
                  <button
                    type='button'
                    onClick={() => setVisible(v => v + PAGE_SIZE)}
                    className={buttonSecondary}
                  >
                    Load {Math.min(PAGE_SIZE, results.length - shown.length)}{' '}
                    more
                  </button>
                )}
              </div>
            </>
          )}

          <CannotFindIt query={query || undefined} className='mt-2' />
        </section>
      </div>
    </>
  );
}
