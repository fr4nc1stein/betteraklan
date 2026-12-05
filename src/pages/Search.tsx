import { FC, ReactNode, useEffect, useMemo, useState } from 'react';

import { Link } from 'react-router-dom';

import { parseAsString, parseAsStringLiteral, useQueryState } from 'nuqs';

import {
  ArrowRightIcon,
  BedIcon,
  BuildingIcon,
  ChevronRightIcon,
  InfoIcon,
  ListIcon,
  LucideIcon,
  MapIcon,
  MapPinIcon,
  PlaneIcon,
  SearchXIcon,
} from 'lucide-react';

import { SEO } from '@/components/layout/SEO';
import { PopularSearches, SearchField } from '@/components/search';
import {
  normalize,
  SEARCH_KINDS,
  SearchHit,
  SearchItem,
  SearchKind,
  searchSite,
  ServiceItem,
  staysNear,
  ThingItem,
  tokenize,
  townFacts,
  TownItem,
} from '@/components/search/siteSearch';
import {
  Breadcrumbs,
  buttonPrimary,
  buttonSecondary,
  chipClass,
  IconTile,
  PhotoCredits,
} from '@/components/site';
import { cn } from '@/lib/utils';

import type { Photo } from '@/data/photos';
import { photoCredit } from '@/data/photos';
import { ServiceResult } from '@/pages/services/components/ServiceResult';
import { suggestServiceUrl } from '@/pages/services/serviceModel';

const KIND_VALUES = SEARCH_KINDS.map(k => k.kind) as [
  SearchKind,
  ...SearchKind[],
];
const kindInfo = (kind: SearchKind) => SEARCH_KINDS.find(k => k.kind === kind)!;

const POPULAR = [
  'Business permit',
  'Birth certificate',
  'Boracay',
  'Ati-Atihan',
  'Kalibo',
];

/** How many results each group shows in "All results" */
const PREVIEW: Record<SearchKind, number> = {
  things: 4,
  stays: 3,
  towns: 4,
  getting: 4,
  services: 3,
  offices: 3,
  health: 3,
};
const PAGE_SIZE = 20;

/** Where each type lives when browsing instead of searching */
const BROWSE: Record<SearchKind, { href: string; text: string }> = {
  services: { href: '/services', text: 'Permits, certificates and assistance' },
  things: { href: '/tourism', text: 'Beaches, falls, churches and festivals' },
  stays: {
    href: '/tourism/accommodations',
    text: 'Accredited hotels and resorts',
  },
  towns: { href: '/government/municipalities', text: 'All 17 towns of Aklan' },
  getting: {
    href: '/tourism/getting-here',
    text: 'Airports, flights and the jetty port',
  },
  health: {
    href: '/map?directory=health',
    text: 'Hospitals and health centres on the map',
  },
  offices: {
    href: '/government/departments',
    text: 'Provincial departments and offices',
  },
};

/* -------------------------------------------------------------------------- */
/* Result pieces                                                              */
/* -------------------------------------------------------------------------- */

/** Real photo, or a coloured stand-in with the type's icon (Figma "Photo"). */
const Thumb: FC<{
  photo?: Photo;
  icon: LucideIcon;
  className?: string;
}> = ({ photo, icon: Icon, className }) => (
  <span
    className={cn(
      'relative flex shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-ba-blue-weak text-ba-blue',
      className
    )}
  >
    {photo ? (
      <img
        src={photo.src}
        alt=''
        title={photoCredit(photo)}
        loading='lazy'
        className='absolute inset-0 size-full object-cover'
      />
    ) : (
      <Icon className='size-6 opacity-70' aria-hidden='true' />
    )}
  </span>
);

const CardResult: FC<{ item: SearchItem }> = ({ item }) => (
  <Link
    to={item.href}
    className='group flex items-center gap-3.5 rounded-2xl border border-ba-line bg-white p-3 transition-[border-color,box-shadow] hover:border-ba-blue-line hover:shadow-[0_6px_16px_rgba(10,23,51,0.06)]'
  >
    <Thumb
      photo={item.photo}
      icon={kindInfo(item.kind).icon}
      className='h-[60px] w-20 sm:h-[72px] sm:w-24'
    />
    <span className='flex min-w-0 flex-col gap-0.5'>
      <span className='text-[16px] leading-[21px] font-bold text-ba-ink group-hover:text-ba-blue'>
        {item.title}
      </span>
      <span className='text-[13px] leading-[18px] text-ba-muted'>
        {item.subtitle}
      </span>
    </span>
  </Link>
);

const RowResult: FC<{ item: SearchItem }> = ({ item }) => {
  const Icon = item.kind === 'stays' ? BedIcon : BuildingIcon;
  return (
    <Link
      to={item.href}
      className='group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-ba-surface'
    >
      <span
        className='flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-ba-blue-weak text-ba-blue'
        aria-hidden='true'
      >
        <Icon className='size-[18px]' />
      </span>
      <span className='flex min-w-0 flex-1 flex-col gap-px'>
        <span className='text-[15px] font-semibold text-ba-ink group-hover:text-ba-blue'>
          {item.title}
        </span>
        <span className='truncate text-[13px] text-ba-muted'>
          {item.subtitle}
        </span>
      </span>
      <ChevronRightIcon
        className='size-4 shrink-0 text-ba-faint group-hover:text-ba-blue'
        aria-hidden='true'
      />
    </Link>
  );
};

const ResultList: FC<{ kind: SearchKind; hits: SearchHit[] }> = ({
  kind,
  hits,
}) => {
  if (kind === 'services') {
    return (
      <ul className='flex flex-col gap-3'>
        {hits.map(h => (
          <li key={h.item.id}>
            <ServiceResult entry={(h.item as ServiceItem).entry} />
          </li>
        ))}
      </ul>
    );
  }
  if (kind === 'stays' || kind === 'offices' || kind === 'health') {
    return (
      <ul className='flex flex-col divide-y divide-ba-line overflow-hidden rounded-2xl border border-ba-line bg-white'>
        {hits.map(h => (
          <li key={h.item.id}>
            <RowResult item={h.item} />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className='grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4'>
      {hits.map(h => (
        <li key={h.item.id}>
          <CardResult item={h.item} />
        </li>
      ))}
    </ul>
  );
};

const Shortcut: FC<{ to: string; icon: LucideIcon; children: ReactNode }> = ({
  to,
  icon: Icon,
  children,
}) => (
  <Link
    to={to}
    className='inline-flex items-center gap-1.5 rounded-full bg-ba-blue-weak px-3 py-[7px] text-[13px] font-semibold text-ba-blue transition-colors hover:bg-ba-blue-line/60'
  >
    <Icon className='size-[15px]' aria-hidden='true' />
    {children}
  </Link>
);

interface BestMatchData {
  item: TownItem | ThingItem;
  eyebrow: string;
  description?: string;
  shortcuts: { to: string; icon: LucideIcon; label: string }[];
}

/** A town or a place whose name starts with the query gets the big card. */
function findBestMatch(
  query: string,
  towns: SearchHit[],
  things: SearchHit[]
): BestMatchData | null {
  const q = tokenize(query).join(' ');
  if (!q) return null;
  const starts = (h: SearchHit) => normalize(h.item.title).startsWith(q);
  const town = towns.find(starts)?.item as TownItem | undefined;
  const thing = town ? undefined : (things.find(starts)?.item as ThingItem);

  if (town) {
    const f = townFacts(town.slug);
    if (!f) return null;
    const parts = [
      f.things && `${f.things} things to do`,
      f.festivals && `${f.festivals} festivals`,
      f.stays && `${f.stays} places to stay`,
    ].filter(Boolean) as string[];
    return {
      item: town,
      eyebrow: 'Best match · Town in Aklan',
      description: parts.length
        ? `${parts.slice(0, -1).join(', ')}${parts.length > 1 ? ' and ' : ''}${parts[parts.length - 1]}, plus the town hall and its officials.`
        : undefined,
      shortcuts: [
        ...(f.stays
          ? [
              {
                to: `/tourism/accommodations/${f.boracayStays ? 'boracay' : 'mainland'}`,
                icon: BedIcon,
                label: `${f.stays} places to stay`,
              },
            ]
          : []),
        ...(f.airportSlug
          ? [
              {
                to: `/tourism/getting-here/${f.airportSlug}`,
                icon: PlaneIcon,
                label: 'Getting here',
              },
            ]
          : []),
        {
          to: `/government/municipalities/${town.slug}`,
          icon: BuildingIcon,
          label: 'Town hall',
        },
        { to: '/map', icon: MapIcon, label: 'On the map' },
      ],
    };
  }

  if (thing) {
    const boracay = /boracay/i.test(thing.title);
    const stays = staysNear(thing.townName, boracay);
    return {
      item: thing,
      eyebrow: `Best match · ${thing.type} in ${thing.townName}`,
      description: thing.description,
      shortcuts: [
        ...(stays
          ? [
              {
                to: `/tourism/accommodations/${boracay ? 'boracay' : 'mainland'}`,
                icon: BedIcon,
                label: `${stays} places to stay`,
              },
            ]
          : []),
        { to: '/tourism/getting-here', icon: PlaneIcon, label: 'Getting here' },
        {
          to: `/tourism/${thing.townSlug}`,
          icon: MapPinIcon,
          label: `${thing.townName} town page`,
        },
        { to: '/map', icon: MapIcon, label: 'On the map' },
      ],
    };
  }
  return null;
}

const BestMatch: FC<{ data: BestMatchData }> = ({ data }) => {
  const { item } = data;
  return (
    <article className='flex flex-col gap-4 rounded-[20px] border border-ba-line bg-white p-3 shadow-[0_6px_9px_rgba(10,23,51,0.05)] sm:flex-row sm:gap-6 sm:p-4'>
      <Link
        to={item.href}
        className='block shrink-0 sm:w-[240px] lg:w-[300px]'
        tabIndex={-1}
        aria-hidden='true'
      >
        <Thumb
          photo={item.photo}
          icon={item.kind === 'towns' ? MapPinIcon : kindInfo('things').icon}
          className='h-[180px] w-full rounded-[14px] sm:h-[200px]'
        />
      </Link>
      <div className='flex min-w-0 flex-1 flex-col gap-2 px-1 pb-1 sm:px-0 sm:py-1.5'>
        <p className='text-[12px] font-bold tracking-[1.04px] text-ba-blue uppercase sm:text-[13px]'>
          {data.eyebrow}
        </p>
        <h2 className='text-[22px] leading-tight font-extrabold tracking-[-0.13px] text-ba-ink sm:text-[26px]'>
          <Link to={item.href} className='hover:text-ba-blue'>
            {item.title}
          </Link>
        </h2>
        {data.description && (
          <p className='text-[15px] leading-[22px] text-ba-muted'>
            {data.description}
          </p>
        )}
        <div className='flex flex-wrap gap-2 pt-1'>
          {data.shortcuts.map(s => (
            <Shortcut key={s.label} to={s.to} icon={s.icon}>
              {s.label}
            </Shortcut>
          ))}
        </div>
      </div>
    </article>
  );
};

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

const SearchPage: FC = () => {
  const [q, setQ] = useQueryState(
    'q',
    parseAsString.withDefault('').withOptions({ throttleMs: 300 })
  );
  const [type, setType] = useQueryState(
    'type',
    parseAsStringLiteral(KIND_VALUES)
  );
  const query = q.trim();
  const result = useMemo(() => searchSite(query), [query]);

  const [visible, setVisible] = useState(PAGE_SIZE);
  useEffect(() => setVisible(PAGE_SIZE), [query, type]);

  /* Groups that have results, best group first */
  const groups = useMemo(
    () =>
      SEARCH_KINDS.filter(k => result.hits[k.kind].length > 0).sort(
        (a, b) =>
          (result.hits[b.kind][0]?.score ?? 0) -
          (result.hits[a.kind][0]?.score ?? 0)
      ),
    [result]
  );

  const best = useMemo(
    () =>
      type || result.fuzzy
        ? null
        : findBestMatch(query, result.hits.towns, result.hits.things),
    [query, result, type]
  );

  const photosShown = useMemo(() => {
    const list: Photo[] = [];
    const add = (p?: Photo) => p && !list.includes(p) && list.push(p);
    if (best) add(best.item.photo);
    if (type) {
      result.hits[type].slice(0, visible).forEach(h => add(h.item.photo));
    } else {
      groups.forEach(g =>
        result.hits[g.kind]
          .slice(0, PREVIEW[g.kind] + 1)
          .forEach(h => add(h.item.photo))
      );
    }
    return list;
  }, [best, groups, result, type, visible]);

  const pick = (term: string) => {
    setQ(term);
    setType(null);
  };

  const pageTitle = query ? `Search: ${query}` : 'Search';

  return (
    <main className='grow bg-white'>
      <SEO
        title={pageTitle}
        description='One search across services, places to visit, places to stay, towns and government offices in Aklan.'
        noIndex={!!query}
      />

      {/* Search head (Figma 74:6455) */}
      <div className='bg-ba-surface'>
        <div className='ba-container flex flex-col gap-4 pt-6 pb-5 md:pt-9'>
          <Breadcrumbs items={[{ label: 'Search' }]} />
          {query ? (
            <h1 className='sr-only'>Search results for “{query}”</h1>
          ) : (
            <div className='flex flex-col gap-3'>
              <h1 className='text-[32px] leading-[38px] font-extrabold tracking-[-0.5px] text-ba-ink md:text-[44px] md:leading-[50px] md:tracking-[-0.66px]'>
                Search BetterAklan
              </h1>
              <p className='text-base leading-6 text-ba-muted md:text-[18px] md:leading-[27px]'>
                One search across services, places to visit, places to stay,
                towns and government offices.
              </p>
            </div>
          )}
          <SearchField
            value={q}
            onChange={v => setQ(v || null)}
            onSubmit={v => setQ(v || null)}
            label='Search the whole site'
            placeholder='Search services, places, towns and offices'
            autoFocus={!query}
            highlighted={!!query}
            className='max-w-[900px]'
          />
          {query ? (
            <p className='text-[15px] text-ba-muted' aria-live='polite'>
              {result.total === 0
                ? `No results for “${query}”`
                : result.fuzzy
                  ? `No exact matches for “${query}”. Showing close matches.`
                  : `Results for “${query}” across the whole site`}
            </p>
          ) : (
            <PopularSearches items={POPULAR} onPick={pick} />
          )}
        </div>
      </div>

      <div className='ba-container pt-6 pb-16 md:pt-7 md:pb-[72px]'>
        {!query ? (
          /* Nothing typed yet: browse by type */
          <section
            aria-labelledby='browse-heading'
            className='flex flex-col gap-4'
          >
            <h2
              id='browse-heading'
              className='text-[18px] font-bold text-ba-ink'
            >
              Or browse
            </h2>
            <ul className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
              {SEARCH_KINDS.map(k => (
                <li key={k.kind}>
                  <Link
                    to={BROWSE[k.kind].href}
                    className='group flex items-center gap-3.5 rounded-2xl border border-ba-line bg-white p-4 transition-colors hover:border-ba-blue-line'
                  >
                    <IconTile icon={k.icon} />
                    <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
                      <span className='text-[16px] font-bold text-ba-ink group-hover:text-ba-blue'>
                        {k.label}
                      </span>
                      <span className='text-[13px] text-ba-muted'>
                        {BROWSE[k.kind].text}
                      </span>
                    </span>
                    <ArrowRightIcon
                      className='size-4 text-ba-faint group-hover:text-ba-blue'
                      aria-hidden='true'
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : result.total === 0 ? (
          /* Nothing found: ask for help instead of an empty page */
          <div className='flex max-w-[900px] flex-col gap-5 rounded-2xl border border-dashed border-ba-line p-6 md:p-8'>
            <IconTile icon={SearchXIcon} />
            <div className='flex flex-col gap-1.5'>
              <h2 className='text-[20px] font-bold text-ba-ink'>
                Not listed yet: “{query}”
              </h2>
              <p className='text-[15px] leading-[22px] text-ba-muted'>
                Check the spelling or try fewer words. If something is missing
                from BetterAklan, tell us and a volunteer will add it.
              </p>
            </div>
            <div className='flex flex-wrap gap-2'>
              <a
                href={suggestServiceUrl(query)}
                target='_blank'
                rel='noreferrer'
                className={buttonPrimary}
              >
                Add it
              </a>
              <Link to='/services' className={buttonSecondary}>
                Browse all services
              </Link>
            </div>
            <PopularSearches items={POPULAR} onPick={pick} />
          </div>
        ) : (
          <div className='grid grid-cols-1 gap-5 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8'>
            {/* Type filters (Figma 74:6467) */}
            <nav
              aria-label='Result types'
              className='lg:sticky lg:top-24 lg:self-start'
            >
              <ul className='-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:px-0 lg:pb-0'>
                {[
                  { kind: null, label: 'All results', icon: ListIcon },
                  ...SEARCH_KINDS,
                ].map(k => {
                  const selected = (type ?? null) === k.kind;
                  const count = k.kind
                    ? result.hits[k.kind].length
                    : result.total;
                  const Icon = k.icon;
                  return (
                    <li key={k.label} className='shrink-0'>
                      <button
                        type='button'
                        onClick={() => setType(k.kind)}
                        aria-pressed={selected}
                        className={cn(
                          chipClass(selected),
                          'lg:flex lg:w-full lg:gap-2.5 lg:rounded-[10px] lg:border-0 lg:px-3 lg:py-2.5 lg:text-[15px]',
                          selected
                            ? 'lg:font-semibold'
                            : 'lg:bg-transparent lg:hover:bg-ba-surface'
                        )}
                      >
                        <Icon
                          className={cn(
                            'hidden size-[18px] shrink-0 lg:block',
                            selected ? 'text-ba-blue' : 'text-ba-muted'
                          )}
                          aria-hidden='true'
                        />
                        <span className='lg:flex-1 lg:text-left'>
                          {k.label}
                        </span>
                        <span
                          className={cn(
                            'text-[12px] font-semibold tabular-nums lg:text-[13px]',
                            selected ? 'text-ba-blue' : 'text-ba-faint'
                          )}
                        >
                          {count}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className='flex min-w-0 flex-col gap-7'>
              {type ? (
                /* One type: everything, with load more */
                <section
                  aria-labelledby='type-heading'
                  className='flex flex-col gap-3'
                >
                  <h2
                    id='type-heading'
                    className='text-[18px] font-bold text-ba-ink'
                  >
                    {kindInfo(type).label} · {result.hits[type].length}
                  </h2>
                  {result.hits[type].length > 0 ? (
                    <>
                      <ResultList
                        kind={type}
                        hits={result.hits[type].slice(0, visible)}
                      />
                      {result.hits[type].length > visible && (
                        <div className='flex flex-col items-center gap-3 pt-2 sm:flex-row sm:justify-between'>
                          <p className='text-[14px] text-ba-muted'>
                            Showing {visible} of {result.hits[type].length}
                          </p>
                          <button
                            type='button'
                            onClick={() => setVisible(v => v + PAGE_SIZE)}
                            className={buttonSecondary}
                          >
                            Load more
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <NoneOfType kind={type} query={query} />
                  )}
                </section>
              ) : (
                <>
                  {best && <BestMatch data={best} />}
                  {groups.map(g => {
                    const hits = result.hits[g.kind].filter(
                      h => h.item.id !== best?.item.id
                    );
                    if (hits.length === 0) return null;
                    const total = result.hits[g.kind].length;
                    // Only one kind matched: show a full page of it
                    const preview = hits.slice(
                      0,
                      groups.length === 1 ? PAGE_SIZE : PREVIEW[g.kind]
                    );
                    return (
                      <section
                        key={g.kind}
                        aria-labelledby={`group-${g.kind}`}
                        className='flex flex-col gap-3'
                      >
                        <div className='flex items-center justify-between gap-4'>
                          <h2
                            id={`group-${g.kind}`}
                            className='text-[18px] font-bold text-ba-ink'
                          >
                            {g.label} · {total}
                          </h2>
                          {hits.length > preview.length && (
                            <button
                              type='button'
                              onClick={() => {
                                setType(g.kind);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className='inline-flex items-center gap-1.5 text-[14px] font-semibold whitespace-nowrap text-ba-blue hover:underline'
                            >
                              See all {total}
                              <ArrowRightIcon
                                className='size-[15px]'
                                aria-hidden='true'
                              />
                            </button>
                          )}
                        </div>
                        <ResultList kind={g.kind} hits={preview} />
                      </section>
                    );
                  })}
                  {result.hits.services.length === 0 && (
                    <NoneOfType kind='services' query={query} />
                  )}
                </>
              )}

              {photosShown.length > 0 && <PhotoCredits photos={photosShown} />}
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

/** Grey note when a type has no results (Figma 74:6650). */
const NoneOfType: FC<{ kind: SearchKind; query: string }> = ({
  kind,
  query,
}) => (
  <div className='flex items-start gap-3.5 rounded-2xl bg-ba-surface px-5 py-[18px]'>
    <InfoIcon
      className='mt-0.5 size-5 shrink-0 text-ba-muted'
      aria-hidden='true'
    />
    <p className='text-[14px] leading-[21px] text-ba-muted'>
      {kind === 'services' ? (
        <>
          No government services mention “{query}”. Looking for a permit or a
          certificate? Try{' '}
          <Link
            to='/services?search=business+permit'
            className='font-medium text-ba-blue hover:underline'
          >
            “business permit”
          </Link>{' '}
          or{' '}
          <Link
            to='/services'
            className='font-medium text-ba-blue hover:underline'
          >
            browse all services
          </Link>
          . Missing one?{' '}
          <a
            href={suggestServiceUrl(query)}
            target='_blank'
            rel='noreferrer'
            className='font-medium text-ba-blue hover:underline'
          >
            Tell us
          </a>
          .
        </>
      ) : (
        <>
          No {kindInfo(kind).label.toLowerCase()} match “{query}”.{' '}
          <Link
            to={BROWSE[kind].href}
            className='font-medium text-ba-blue hover:underline'
          >
            Browse {kindInfo(kind).label.toLowerCase()}
          </Link>
          .
        </>
      )}
    </p>
  </div>
);

export default SearchPage;
