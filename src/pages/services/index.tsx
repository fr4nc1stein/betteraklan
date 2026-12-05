import { useRef } from 'react';

import { Link } from 'react-router-dom';

import { ChevronDownIcon, SearchXIcon } from 'lucide-react';

import { SEO } from '@/components/layout/SEO';
import { PopularSearches, SearchField } from '@/components/search';
import {
  buttonPrimary,
  buttonSecondary,
  IconTile,
  PageHead,
} from '@/components/site';

import { CannotFindIt } from './components/CannotFindIt';
import {
  CharterFilters,
  ServiceFilterBar,
  ServiceFilterSidebar,
} from './components/ServiceFilters';
import { ServiceResult } from './components/ServiceResult';
import { suggestServiceUrl } from './serviceModel';

import {
  PAGE_SIZE,
  SORTS,
  Sort,
  useServiceCatalogue,
} from './useServiceCatalogue';

const POPULAR = [
  'Birth certificate',
  'Business permit',
  'Marriage license',
  'Medical assistance',
  'Scholarships',
];

const SORT_LABELS: Record<Sort, string> = {
  relevance: 'Best match',
  az: 'A–Z',
  za: 'Z–A',
  quickest: 'By classification',
};

export default function ServicesPage() {
  const {
    search,
    setSearch,
    category,
    categoryInfo,
    query,
    sort,
    setSortParam,
    allEntries,
    charterOnly,
    charterFilters,
    filterProps,
    results,
    shown,
    clearAll,
    loadMore,
  } = useServiceCatalogue();
  const resultsRef = useRef<HTMLDivElement>(null);
  const scrollToResults = () => {
    if (window.matchMedia('(max-width: 1023px)').matches) {
      resultsRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  const heading = charterOnly
    ? '2026 Aklan Citizen’s Charter'
    : categoryInfo
      ? categoryInfo.label
      : 'Government services';
  const description = charterOnly
    ? 'Fourth edition · Provincial Government of Aklan'
    : categoryInfo
      ? `${allEntries.filter(e => e.category.slug === category).length} services about ${categoryInfo.label.toLowerCase()} from the Province and the municipalities of Aklan: what you need, where to go and how long it takes.`
      : `${allEntries.length} services from the Province and the municipalities of Aklan: what you need, where to go and how long it takes.`;

  return (
    <>
      <SEO
        title={
          charterOnly
            ? heading
            : categoryInfo
              ? `${categoryInfo.label} services`
              : 'Services'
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
            {charterOnly ? (
              <CharterFilters {...charterFilters} />
            ) : (
              <PopularSearches
                items={POPULAR}
                current={query}
                onPick={term => {
                  setSearch(term);
                  scrollToResults();
                }}
              />
            )}
            <Link
              className='w-fit text-sm font-semibold text-ba-blue hover:underline'
              to={charterOnly ? '/services' : '/services?source=aklan-2026'}
            >
              {charterOnly
                ? 'Back to public services'
                : 'Browse the 2026 Aklan Citizen’s Charter'}
            </Link>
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
          className='flex min-w-0 scroll-mt-24 flex-col gap-3.5'
        >
          <div className='flex flex-wrap items-center justify-between gap-4'>
            <h2
              id='services-results-heading'
              className='text-[18px] font-bold text-ba-ink [overflow-wrap:anywhere]'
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
            <EmptyResults query={query} clearAll={clearAll} />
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
                    onClick={loadMore}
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

function EmptyResults({
  query,
  clearAll,
}: {
  query: string;
  clearAll: () => void;
}) {
  return (
    <div className='flex flex-col items-start gap-4 rounded-2xl border border-dashed border-ba-line bg-white p-6 md:flex-row md:items-center md:p-7'>
      <IconTile icon={SearchXIcon} />
      <div className='flex min-w-0 flex-1 flex-col gap-1'>
        <p className='text-[17px] font-bold text-ba-ink'>
          Not listed yet{query ? `: “${query}”` : ''}
        </p>
        <p className='text-[14px] leading-[21px] text-ba-muted'>
          We could not find a service that matches. Try fewer words or another
          category, or help us add it so the next person finds it.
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
        <button type='button' onClick={clearAll} className={buttonSecondary}>
          Clear search
        </button>
      </div>
    </div>
  );
}
