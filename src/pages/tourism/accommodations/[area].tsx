import { useEffect, useMemo, useRef, useState } from 'react';

import { NavLink, Navigate, useParams } from 'react-router-dom';

import { ChevronDownIcon, InfoIcon, SearchIcon, XIcon } from 'lucide-react';

import { PageHead, buttonSecondary } from '@/components/site';

import { config } from '@/lib/lguConfig';
import { cn } from '@/lib/utils';

import { FilterSelect } from './components/FilterSelect';
import { StayMap } from './components/StayMap';
import { StayRow } from './components/StayRow';
import {
  AREAS,
  AREA_LABEL,
  AREA_SHORT,
  Area,
  PIN_OPTIONS,
  PinFilter,
  SORT_OPTIONS,
  SOURCE_URL,
  SortKey,
  Stay,
  allStays,
  areaCounts,
  countBy,
  hasPin,
  isExact,
} from './components/stayData';

const PAGE_SIZE = 20;
const CHIP_LIMIT = 8;

const isArea = (v: string | undefined): v is Area =>
  !!v && (AREAS as string[]).includes(v);

export default function AccommodationsPage() {
  const { area } = useParams<{ area: string }>();
  if (!isArea(area)) {
    return <Navigate to='/tourism/accommodations/boracay' replace />;
  }
  // Fresh filters for each area
  return <WhereToStay key={area} area={area} />;
}

/** Figma: "Area switch" — Boracay Island / Mainland Aklan with counts. */
function AreaSwitch() {
  return (
    <nav
      aria-label='Area'
      className='flex w-full gap-1 rounded-xl bg-ba-surface p-1 md:w-auto'
    >
      {AREAS.map(a => (
        <NavLink
          key={a}
          to={`/tourism/accommodations/${a}`}
          className={({ isActive }) =>
            cn(
              'flex flex-1 items-center justify-center gap-2 rounded-[9px] px-3 py-2.5 text-[15px] font-semibold whitespace-nowrap transition-colors sm:px-4 md:flex-none',
              isActive
                ? 'bg-white text-ba-ink shadow-[0_1px_1.5px_rgba(10,23,51,0.08)]'
                : 'text-ba-muted hover:text-ba-ink'
            )
          }
        >
          {({ isActive }) => (
            <>
              {/* "Boracay" / "Mainland" on phones */}
              <span>
                {AREA_LABEL[a].split(' ')[0]}
                <span className='hidden sm:inline'>
                  {' '}
                  {AREA_LABEL[a].split(' ').slice(1).join(' ')}
                </span>
              </span>
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-[12px] font-bold',
                  isActive
                    ? 'bg-ba-blue-weak text-ba-blue'
                    : 'bg-white text-ba-muted'
                )}
              >
                {areaCounts[a]}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

function WhereToStay({ area }: { area: Area }) {
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState('all');
  const [locality, setLocality] = useState<string | null>(null);
  const [pin, setPin] = useState<PinFilter>('any');
  const [sort, setSort] = useState<SortKey>('az');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showAllChips, setShowAllChips] = useState(false);

  const mapRef = useRef<HTMLDivElement>(null);
  const scrollToRow = useRef<number | null>(null);

  const areaStays = useMemo(
    () =>
      allStays
        .filter(s => s.area === area)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [area]
  );

  const matching = useMemo(() => {
    const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return areaStays;
    return areaStays.filter(s => {
      const haystack = `${s.name} ${s.address}`.toLowerCase();
      return terms.every(t => haystack.includes(t));
    });
  }, [areaStays, search]);

  // Search + pin accuracy: the base for every count shown
  const searched = useMemo(
    () =>
      matching.filter(s => {
        if (pin === 'exact') return isExact(s);
        if (pin === 'approximate') return hasPin(s) && !isExact(s);
        return true;
      }),
    [matching, pin]
  );

  const groupOptions = useMemo(
    () => [
      { value: 'all', label: 'All', count: searched.length },
      ...countBy(searched, s => s.group)
        .sort((a, b) => a.value.localeCompare(b.value))
        .map(g => ({ value: g.value, label: g.value, count: g.count })),
    ],
    [searched]
  );

  // Pin accuracy counts ignore the pin filter itself
  const pinOptions = useMemo(() => {
    const counts: Record<PinFilter, number> = {
      any: matching.length,
      exact: matching.filter(isExact).length,
      approximate: matching.filter(s => hasPin(s) && !isExact(s)).length,
    };
    return PIN_OPTIONS.map(o => ({ ...o, count: counts[o.value] }));
  }, [matching]);

  const inGroup = useMemo(
    () =>
      area === 'boracay' && group !== 'all'
        ? searched.filter(s => s.group === group)
        : searched,
    [searched, group, area]
  );

  const chips = useMemo(() => countBy(inGroup, s => s.locality), [inGroup]);

  const filtered = useMemo(
    () => (locality ? inGroup.filter(s => s.locality === locality) : inGroup),
    [inGroup, locality]
  );

  const sorted = useMemo(() => {
    if (sort === 'za') return [...filtered].reverse();
    if (sort === 'exact-first')
      return [...filtered].sort(
        (a, b) => Number(isExact(b)) - Number(isExact(a))
      );
    return filtered;
  }, [filtered, sort]);

  const pins = useMemo(() => filtered.filter(hasPin), [filtered]);

  const selected = useMemo(
    () => areaStays.find(s => s.id === selectedId) ?? null,
    [areaStays, selectedId]
  );

  // Back to the first page whenever the result set changes
  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [search, group, locality, pin, sort]);

  // After picking a place on the map, bring its row into view (desktop,
  // where list and map sit side by side)
  useEffect(() => {
    const id = scrollToRow.current;
    if (id == null) return;
    scrollToRow.current = null;
    if (!window.matchMedia('(min-width: 1024px)').matches) return;
    document
      .getElementById(`stay-${id}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [selectedId, visible]);

  const selectFromMap = (stay: Stay | null) => {
    setSelectedId(stay?.id ?? null);
    if (!stay) return;
    const index = sorted.findIndex(s => s.id === stay.id);
    if (index >= visible) {
      setVisible(Math.ceil((index + 1) / PAGE_SIZE) * PAGE_SIZE);
    }
    scrollToRow.current = stay.id;
  };

  const showOnMap = (stay: Stay) => {
    setSelectedId(stay.id);
    if (!window.matchMedia('(min-width: 1024px)').matches) {
      mapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const clearFilters = () => {
    setSearch('');
    setGroup('all');
    setLocality(null);
    setPin('any');
  };

  const hasFilters =
    search !== '' || group !== 'all' || locality !== null || pin !== 'any';

  const shownChips = showAllChips
    ? chips
    : chips.filter(
        (c, i) => i < CHIP_LIMIT || (locality !== null && c.value === locality)
      );
  const hiddenChipCount = chips.length - shownChips.length;

  const total = sorted.length;
  const shown = Math.min(visible, total);
  const everyPinned = allStays.every(hasPin);

  const chipCls = (active: boolean) =>
    cn(
      'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-[7px] text-[13px] font-semibold whitespace-nowrap transition-colors',
      active
        ? 'border-ba-ink bg-ba-ink text-white'
        : 'border-ba-line bg-white text-ba-body hover:border-ba-blue-line hover:bg-ba-blue-weak'
    );

  return (
    <>
      <PageHead
        className='pb-5 md:pb-5'
        breadcrumbs={[
          { label: 'Tourism', href: '/tourism' },
          { label: 'Where to stay', href: '/tourism/accommodations' },
          { label: area === 'boracay' ? 'Boracay' : 'Mainland Aklan' },
        ]}
        title='Where to stay'
        description={`${allStays.length} DOT-listed accommodation establishments from the Provincial Government of ${config.lgu.name}, ${
          everyPinned
            ? 'each pinned on the map.'
            : 'pinned on the map where the address allows.'
        }`}
        actions={<AreaSwitch />}
      />

      {/* Toolbar */}
      <div className='ba-container flex flex-col gap-3 pb-3.5 md:flex-row md:items-center'>
        <label className='flex min-w-0 flex-1 items-center gap-2.5 rounded-[10px] border border-ba-line bg-white px-3.5 py-[11px] focus-within:border-ba-blue focus-within:ring-2 focus-within:ring-ba-blue/20'>
          <SearchIcon
            className='size-[18px] shrink-0 text-ba-faint'
            aria-hidden='true'
          />
          <span className='sr-only'>Search places to stay</span>
          <input
            type='search'
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder='Search by name or address'
            className='min-w-0 flex-1 bg-transparent text-[15px] text-ba-ink outline-none placeholder:text-ba-faint [&::-webkit-search-cancel-button]:hidden'
          />
          {search && (
            <button
              type='button'
              onClick={() => setSearch('')}
              className='rounded p-0.5 text-ba-faint hover:text-ba-ink'
              aria-label='Clear search'
            >
              <XIcon className='size-4' aria-hidden='true' />
            </button>
          )}
        </label>
        <div className='-mx-4 flex gap-3 overflow-x-auto px-4 pb-0.5 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden'>
          {area === 'boracay' && (
            <FilterSelect
              label='Barangay'
              value={group}
              options={groupOptions}
              onChange={v => {
                setGroup(v);
                setLocality(null);
              }}
            />
          )}
          <FilterSelect
            label='Pin'
            value={pin}
            options={pinOptions}
            onChange={setPin}
          />
          <FilterSelect
            label='Sort'
            value={sort}
            options={SORT_OPTIONS}
            onChange={setSort}
          />
        </div>
      </div>

      {/* Area chips */}
      <div
        role='group'
        aria-label={area === 'boracay' ? 'Areas of Boracay' : 'Towns'}
        className='ba-container flex gap-2 overflow-x-auto pb-6 [scrollbar-width:none] md:flex-wrap md:overflow-visible [&::-webkit-scrollbar]:hidden'
      >
        <button
          type='button'
          aria-pressed={locality === null}
          onClick={() => setLocality(null)}
          className={chipCls(locality === null)}
        >
          {area === 'boracay' ? 'All areas' : 'All towns'}
          <span
            className={cn(
              'text-[12px] font-medium',
              locality === null ? 'text-ba-notice-text' : 'text-ba-faint'
            )}
          >
            {inGroup.length}
          </span>
        </button>
        {shownChips.map(c => {
          const active = c.value === locality;
          return (
            <button
              key={c.value}
              type='button'
              aria-pressed={active}
              onClick={() => setLocality(active ? null : c.value)}
              className={chipCls(active)}
            >
              {c.value}
              <span
                className={cn(
                  'text-[12px] font-medium',
                  active ? 'text-ba-notice-text' : 'text-ba-faint'
                )}
              >
                {c.count}
              </span>
            </button>
          );
        })}
        {(hiddenChipCount > 0 || showAllChips) && chips.length > CHIP_LIMIT && (
          <button
            type='button'
            onClick={() => setShowAllChips(v => !v)}
            className='inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-[7px] text-[13px] font-semibold whitespace-nowrap text-ba-blue hover:underline'
          >
            {showAllChips ? 'Fewer' : `${hiddenChipCount} more`}
            <ChevronDownIcon
              className={cn('size-4', showAllChips && 'rotate-180')}
              aria-hidden='true'
            />
          </button>
        )}
      </div>

      {/* List and map */}
      <div className='ba-container grid grid-cols-1 items-start gap-5 pb-10 lg:grid-cols-[minmax(0,600fr)_minmax(0,576fr)] lg:gap-6'>
        <section aria-label='Places to stay' className='flex flex-col gap-3'>
          <div className='flex items-baseline justify-between gap-4'>
            <h2 className='text-[16px] font-bold text-ba-ink'>
              {total} {total === 1 ? 'place' : 'places'} {AREA_SHORT[area]}
            </h2>
            {total > 0 && (
              <p className='text-[14px] whitespace-nowrap text-ba-muted'>
                Showing 1–{shown}
              </p>
            )}
          </div>

          {total === 0 ? (
            <div className='flex flex-col items-center gap-3 rounded-[14px] border border-dashed border-ba-line px-6 py-12 text-center'>
              <p className='text-[16px] font-bold text-ba-ink'>
                No places match these filters
              </p>
              <p className='max-w-sm text-[14px] text-ba-muted'>
                Try a shorter search or another area. Names follow the
                provincial DOT list.
              </p>
              {hasFilters && (
                <button
                  type='button'
                  onClick={clearFilters}
                  className={buttonSecondary}
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <ul className='flex flex-col gap-3'>
              {sorted.slice(0, visible).map(stay => (
                <li key={stay.id}>
                  <StayRow
                    stay={stay}
                    selected={stay.id === selectedId}
                    onShowOnMap={showOnMap}
                  />
                </li>
              ))}
            </ul>
          )}

          {total > 0 && (
            <div className='flex flex-wrap items-center justify-between gap-3 pt-2'>
              <p className='text-[14px] text-ba-muted'>
                {shown < total
                  ? `Showing 1–${shown} of ${total}`
                  : `Showing all ${total}`}
              </p>
              {shown < total && (
                <button
                  type='button'
                  onClick={() => setVisible(v => v + PAGE_SIZE)}
                  className={buttonSecondary}
                >
                  Load {Math.min(PAGE_SIZE, total - shown)} more
                  <ChevronDownIcon className='size-4' aria-hidden='true' />
                </button>
              )}
            </div>
          )}
        </section>

        <div
          ref={mapRef}
          className='order-first scroll-mt-24 lg:sticky lg:top-24 lg:order-none'
        >
          <StayMap
            area={area}
            pins={pins}
            selected={selected}
            onSelect={selectFromMap}
            className='h-[340px] md:h-[440px] lg:h-[calc(100vh-120px)] lg:max-h-[880px] lg:min-h-[520px]'
          />
        </div>
      </div>

      {/* About this list */}
      <div className='ba-container pb-16'>
        <div className='flex items-start gap-3.5 rounded-[14px] bg-ba-surface px-5 py-[18px]'>
          <InfoIcon
            className='mt-px size-5 shrink-0 text-ba-muted'
            aria-hidden='true'
          />
          <p className='text-[14px] leading-[21px] text-ba-muted'>
            About this list: DOT-listed establishments from the{' '}
            <a
              href={SOURCE_URL}
              target='_blank'
              rel='noreferrer'
              className='font-medium text-ba-blue hover:underline'
            >
              Provincial Government of {config.lgu.name}
            </a>
            . Pins come from the published addresses via OpenStreetMap;
            “approximate” pins sit at the centre of the barangay or town, so
            check the exact location with the place before you go. Missing a
            place or a wrong pin?{' '}
            <a
              href={`${config.portal.githubUrl}/issues/new`}
              target='_blank'
              rel='noreferrer'
              className='font-medium text-ba-blue hover:underline'
            >
              Tell us
            </a>
            .
          </p>
        </div>
      </div>
    </>
  );
}
