import {
  FormEvent,
  ReactNode,
  Suspense,
  lazy,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';

import {
  ArrowRightIcon,
  BedIcon,
  CalendarIcon,
  CameraIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ListIcon,
  LucideIcon,
  MapIcon,
  PhoneIcon,
  PlaneIcon,
  PlayIcon,
  SearchIcon,
  ShieldIcon,
} from 'lucide-react';

import {
  ArrowLink,
  PhotoCredits,
  SectionHeader,
  Skeleton,
  buttonPrimary,
  buttonSecondary,
} from '@/components/site';

import { config } from '@/lib/lguConfig';
import { cn } from '@/lib/utils';

import { emergencyHotlinesUrl } from '@/data/navigation';
import { Photo, photoCredit, photos } from '@/data/photos';
import {
  TopPlaceGroup,
  stays,
  topPlaces,
  tourismTotals,
  towns,
} from '@/data/tourism/towns';

import { FestivalCalendar } from './components/FestivalCalendar';
import { HeroBreadcrumbs } from './components/HeroBreadcrumbs';
import { PlaceCard } from './components/PlaceCard';
import { TownCard } from './components/TownCard';
import { INTERESTS, InterestId, isInterest } from './components/search';
import { TourismSearchResults } from './components/TourismSearch';
import { useMediaQuery } from './components/useMediaQuery';

const TownsMap = lazy(() => import('./components/TownsMap'));

const VIDEO_ID = '0iy3YKv1FZk';
const gettingHereHref = config.features.airports
  ? '/tourism/getting-here'
  : '/tourism#getting-here';
const suggestFixUrl = `${config.portal.githubUrl}/issues/new`;

const isExternal = (href: string) => /^https?:\/\//.test(href);

/* -------------------------------------------------------------------------- */
/* Hero                                                                       */
/* -------------------------------------------------------------------------- */

function VideoCard() {
  const [playing, setPlaying] = useState(false);
  const thumb = photos['boracay-3'];
  return (
    <div className='flex w-[340px] shrink-0 flex-col gap-3 rounded-[18px] border border-white/20 bg-[rgba(11,27,63,0.55)] px-3 pt-3 pb-4 backdrop-blur-sm'>
      <div className='relative aspect-[316/178] w-full overflow-hidden rounded-xl bg-ba-navy'>
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1`}
            title='Welcome to Aklan'
            className='absolute inset-0 size-full'
            allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'
            allowFullScreen
          />
        ) : (
          <button
            type='button'
            onClick={() => setPlaying(true)}
            className='group absolute inset-0 flex items-center justify-center'
            aria-label='Play video: Welcome to Aklan'
          >
            <img
              src={thumb.src}
              srcSet={thumb.srcSet}
              sizes='320px'
              alt=''
              title={photoCredit(thumb)}
              className='absolute inset-0 size-full object-cover'
            />
            <span className='relative flex size-14 items-center justify-center rounded-full bg-white shadow-[0_6px_9px_rgba(10,23,51,0.3)] transition-transform group-hover:scale-105'>
              <PlayIcon
                className='size-[22px] translate-x-0.5 text-ba-blue'
                aria-hidden='true'
              />
            </span>
          </button>
        )}
      </div>
      <div className='flex flex-col gap-0.5 px-1'>
        <p className='text-xs font-bold tracking-[0.72px] text-ba-gold uppercase'>
          Watch · Aklan Tourism
        </p>
        <p className='text-[17px] font-bold text-white'>Welcome to Aklan</p>
        <p className='text-[13px] text-white/75'>
          Official provincial tourism video
        </p>
      </div>
    </div>
  );
}

interface HeroProps {
  query: string;
  interest: InterestId | null;
  onQueryChange: (q: string) => void;
  onSubmit: () => void;
  onInterest: (id: InterestId) => void;
}

function Hero({
  query,
  interest,
  onQueryChange,
  onSubmit,
  onInterest,
}: HeroProps) {
  const desktop = useMediaQuery('(min-width: 768px)');
  const hero = photos['hero-2'];
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <section className='relative isolate overflow-hidden bg-ba-navy text-white'>
      <img
        src={hero.src}
        srcSet={hero.srcSet}
        sizes='100vw'
        alt=''
        title={photoCredit(hero)}
        className='absolute inset-0 -z-20 size-full object-cover'
      />
      <div
        className='absolute inset-0 -z-10 bg-gradient-to-b from-[rgba(11,27,63,0.1)] to-[rgba(11,27,63,0.9)] md:bg-gradient-to-r md:from-[rgba(11,27,63,0.9)] md:via-[rgba(11,27,63,0.45)] md:via-60% md:to-[rgba(11,27,63,0.05)]'
        aria-hidden='true'
      />
      <div className='ba-container flex min-h-[470px] flex-col justify-end gap-5 pt-12 pb-6 md:min-h-[600px] md:justify-center md:gap-7 md:pt-12 md:pb-14'>
        <HeroBreadcrumbs items={[{ label: 'Tourism' }]} />

        <div className='flex flex-col gap-12 lg:flex-row lg:items-end lg:justify-between'>
          <div className='flex w-full max-w-[760px] flex-col gap-4 md:gap-[22px]'>
            <h1 className='text-[40px] leading-[46px] font-extrabold tracking-[-1px] md:text-[68px] md:leading-[72px] md:tracking-[-1.7px]'>
              Discover {config.lgu.name}
            </h1>
            <p className='text-base leading-[25px] text-white/90 md:text-[19px] md:leading-[29px]'>
              <span className='md:hidden'>
                Boracay, the Ati-Atihan and {tourismTotals.towns} towns to
                explore: places, festivals, stays and how to get here.
              </span>
              <span className='hidden md:inline'>
                From the white sand of Boracay to the drums of the Ati-Atihan,
                plan a trip across all {tourismTotals.towns} towns: places to
                see, festivals by month, where to stay and how to get here.
              </span>
            </p>

            <form
              role='search'
              onSubmit={submit}
              className='flex items-center gap-3 rounded-xl bg-white py-1.5 pr-1.5 pl-4 shadow-[0_12px_16px_rgba(10,23,51,0.3)] md:rounded-[14px] md:py-2 md:pr-2 md:pl-5'
            >
              <SearchIcon
                className='size-5 shrink-0 text-ba-faint md:size-[22px]'
                aria-hidden='true'
              />
              <label htmlFor='tourism-search' className='sr-only'>
                Search places, festivals, food and towns
              </label>
              <input
                id='tourism-search'
                type='search'
                value={query}
                onChange={e => onQueryChange(e.target.value)}
                placeholder={
                  desktop
                    ? 'Search beaches, falls, festivals or a town'
                    : 'Beaches, falls, festivals, towns'
                }
                className='h-9 min-w-0 flex-1 bg-transparent text-base text-ba-ink placeholder:text-ba-faint focus:outline-none md:h-[46px] md:text-[17px]'
              />
              <button
                type='submit'
                className={cn(buttonPrimary, 'hidden px-[26px] py-3.5 md:flex')}
              >
                Search
              </button>
            </form>

            <div
              className='-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden'
              role='group'
              aria-label='Interests'
            >
              {INTERESTS.map(item => {
                const active = interest === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type='button'
                    aria-pressed={active}
                    aria-label={item.label}
                    onClick={() => onInterest(item.id)}
                    className={cn(
                      'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors md:px-3.5 md:py-2',
                      active
                        ? 'border-white bg-white text-ba-navy'
                        : 'border-white/30 bg-white/14 text-white hover:bg-white/24'
                    )}
                  >
                    <Icon className='size-4' aria-hidden='true' />
                    <span className='md:hidden'>{item.short}</span>
                    <span className='hidden md:inline'>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className='hidden lg:block'>
            <VideoCard />
          </div>
        </div>

        <dl className='hidden flex-wrap items-end gap-x-7 gap-y-2 md:flex'>
          {[
            [tourismTotals.towns, 'towns'],
            [tourismTotals.spots, 'spots listed'],
            [tourismTotals.festivals, 'festivals'],
            [tourismTotals.stays, 'places to stay'],
          ].map(([n, label]) => (
            <div key={label} className='flex items-end gap-1.5'>
              <dt className='sr-only'>{label}</dt>
              <dd className='text-[22px] leading-none font-extrabold text-white'>
                {n}
              </dd>
              <dd className='text-sm leading-none text-white/80'>{label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Plan your trip (shortcuts)                                                 */
/* -------------------------------------------------------------------------- */

interface Shortcut {
  icon: LucideIcon;
  phoneIcon?: LucideIcon;
  title: string;
  phoneTitle?: string;
  phoneSub: string;
  description: string;
  link: string;
  href: string;
}

const shortcuts: Shortcut[] = [
  {
    icon: PlaneIcon,
    title: 'Getting here',
    phoneSub: 'KLO or MPH',
    description:
      'Fly into Caticlan (MPH) for Boracay, or Kalibo (KLO) for more flights.',
    link: 'Flight schedule',
    href: gettingHereHref,
  },
  {
    icon: BedIcon,
    title: 'Where to stay',
    phoneSub: `${stays.total} places`,
    description: `${stays.total} DOT-listed places: ${stays.boracay.total} on Boracay and ${stays.mainland.total} on the mainland.`,
    link: 'Browse places to stay',
    href: '/tourism/accommodations/boracay',
  },
  {
    icon: CalendarIcon,
    title: 'Festivals',
    phoneSub: 'By month',
    description:
      'The Ati-Atihan in Kalibo peaks on the third Sunday of January.',
    link: 'Festival calendar',
    href: '/tourism#festivals',
  },
  {
    icon: ShieldIcon,
    phoneIcon: PhoneIcon,
    title: 'Help while travelling',
    phoneTitle: 'Hotlines',
    phoneSub: 'Help & 911',
    description:
      'Emergency 911, plus police, hospital and coast guard numbers.',
    link: 'Emergency hotlines',
    href: emergencyHotlinesUrl,
  },
];

function SmartLink({
  href,
  className,
  children,
  ...rest
}: {
  href: string;
  className?: string;
  children: ReactNode;
  'aria-label'?: string;
}) {
  return isExternal(href) ? (
    <a
      href={href}
      target='_blank'
      rel='noreferrer'
      className={className}
      {...rest}
    >
      {children}
    </a>
  ) : (
    <Link to={href} className={className} {...rest}>
      {children}
    </Link>
  );
}

function PlanYourTrip() {
  return (
    <section aria-label='Plan your trip' className='bg-ba-surface py-5 md:py-8'>
      <ul className='ba-container grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4'>
        {shortcuts.map(s => {
          const Icon = s.icon;
          const PhoneIconCmp = s.phoneIcon ?? s.icon;
          return (
            <li key={s.title} className='flex'>
              <SmartLink
                href={s.href}
                className='group flex w-full items-center gap-2.5 rounded-[14px] border border-ba-line bg-white p-3 transition-colors hover:border-ba-blue-line md:flex-col md:items-start md:rounded-2xl md:p-5'
              >
                <span
                  className='flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-ba-blue-weak text-ba-blue md:size-11 md:rounded-xl'
                  aria-hidden='true'
                >
                  <PhoneIconCmp className='size-5 md:hidden' />
                  <Icon className='hidden size-[22px] md:block' />
                </span>
                <span className='flex min-w-0 flex-col gap-0.5 md:gap-3'>
                  <span className='text-[15px] leading-5 font-bold tracking-[-0.1px] whitespace-nowrap text-ba-ink md:text-[17px] md:tracking-normal md:whitespace-normal'>
                    <span className='md:hidden'>{s.phoneTitle ?? s.title}</span>
                    <span className='hidden md:inline'>{s.title}</span>
                  </span>
                  <span className='text-[13px] text-ba-muted md:hidden'>
                    {s.phoneSub}
                  </span>
                  <span className='hidden text-sm leading-[21px] text-ba-muted md:block'>
                    {s.description}
                  </span>
                  <span className='hidden items-center gap-1.5 text-sm font-semibold text-ba-blue group-hover:underline md:inline-flex'>
                    {s.link}
                    <ArrowRightIcon className='size-4' aria-hidden='true' />
                  </span>
                </span>
              </SmartLink>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Top places                                                                 */
/* -------------------------------------------------------------------------- */

const PLACE_FILTERS: { id: TopPlaceGroup | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'beaches', label: 'Beaches' },
  { id: 'nature', label: 'Nature' },
  { id: 'festivals-heritage', label: 'Festivals & heritage' },
];

const filterClass = (active: boolean) =>
  cn(
    'rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors',
    active
      ? 'border-ba-ink bg-ba-ink text-white'
      : 'border-ba-line bg-white text-ba-ink hover:border-ba-blue-line hover:bg-ba-blue-weak'
  );

function TopPlaces() {
  const [group, setGroup] = useState<TopPlaceGroup | 'all'>('all');
  const [expanded, setExpanded] = useState(false);
  const [slide, setSlide] = useState(0);
  const rail = useRef<HTMLUListElement>(null);

  const places = topPlaces.filter(p => group === 'all' || p.group === group);
  const visible = expanded ? places : places.slice(0, 9);

  const onRailScroll = () => {
    const el = rail.current;
    if (!el || !el.firstElementChild) return;
    const step = (el.firstElementChild as HTMLElement).offsetWidth + 12;
    setSlide(Math.round(el.scrollLeft / step));
  };

  return (
    <section
      id='things-to-do'
      aria-labelledby='things-to-do-title'
      className='scroll-mt-20 py-10 md:py-20'
    >
      <div className='ba-container flex flex-col gap-5 md:gap-8'>
        <SectionHeader
          id='things-to-do-title'
          eyebrow='Things to do'
          title='Top places to visit'
          description={
            <span className='hidden md:inline'>
              Highlights from the provincial tourism list, with a photo, what
              kind of place it is and which town it is in.
            </span>
          }
          action={
            <div
              className='hidden flex-wrap gap-2 md:flex'
              role='group'
              aria-label='Filter places'
            >
              {PLACE_FILTERS.map(f => (
                <button
                  key={f.id}
                  type='button'
                  aria-pressed={group === f.id}
                  onClick={() => {
                    setGroup(f.id);
                    setExpanded(false);
                  }}
                  className={filterClass(group === f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          }
        />

        {/* Phone: swipeable cards */}
        <div className='md:hidden'>
          <ul
            ref={rail}
            onScroll={onRailScroll}
            className='-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto scroll-smooth px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
          >
            {topPlaces.map((p, i) => (
              <li key={p.id} className='w-[290px] shrink-0 snap-start'>
                <PlaceCard place={p} className='h-full' priority={i === 0} />
              </li>
            ))}
          </ul>
          <div className='mt-4 flex justify-center gap-1.5' aria-hidden='true'>
            {topPlaces.map((p, i) => (
              <span
                key={p.id}
                className={cn(
                  'h-1.5 rounded-full transition-all',
                  i === slide ? 'w-4 bg-ba-blue' : 'w-1.5 bg-ba-line'
                )}
              />
            ))}
          </div>
        </div>

        {/* Desktop / tablet: grid */}
        <ul className='hidden gap-x-6 gap-y-8 md:grid md:grid-cols-2 lg:grid-cols-3'>
          {visible.map(p => (
            <li key={p.id} className='flex'>
              <PlaceCard place={p} className='w-full' />
            </li>
          ))}
        </ul>
        {places.length > visible.length && (
          <button
            type='button'
            onClick={() => setExpanded(true)}
            className={cn(
              buttonSecondary,
              'hidden self-center px-5 py-3 text-[15px] md:inline-flex'
            )}
          >
            See all {places.length} places
            <ArrowRightIcon className='size-4' aria-hidden='true' />
          </button>
        )}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Explore by town                                                            */
/* -------------------------------------------------------------------------- */

function ExploreByTown() {
  const [view, setView] = useState<'list' | 'map'>('list');
  const [showAll, setShowAll] = useState(false);

  return (
    <section
      id='towns'
      aria-labelledby='towns-title'
      className='scroll-mt-20 py-10 md:py-20'
    >
      <div className='ba-container flex flex-col gap-5 md:gap-8'>
        <SectionHeader
          id='towns-title'
          eyebrow='Towns'
          title='Explore by town'
          description={
            <>
              All {towns.length} municipalities.
              <span className='hidden md:inline'>
                {' '}
                Each one has its own page with spots, festivals and local food.
              </span>
            </>
          }
          action={
            <div
              className='hidden gap-1 rounded-xl bg-ba-surface p-1 md:flex'
              role='group'
              aria-label='View'
            >
              {(
                [
                  ['list', 'List', ListIcon],
                  ['map', 'Map', MapIcon],
                ] as const
              ).map(([id, label, Icon]) => (
                <button
                  key={id}
                  type='button'
                  aria-pressed={view === id}
                  onClick={() => setView(id)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-[9px] px-3.5 py-2 text-sm font-semibold transition-colors',
                    view === id
                      ? 'bg-white text-ba-ink shadow-[0_1px_1.5px_rgba(10,23,51,0.08)]'
                      : 'text-ba-muted hover:text-ba-ink'
                  )}
                >
                  <Icon className='size-4' aria-hidden='true' />
                  {label}
                </button>
              ))}
            </div>
          }
        />

        {view === 'map' ? (
          <div className='hidden flex-col gap-3 md:flex'>
            <div className='relative z-0 h-[540px] overflow-hidden rounded-2xl border border-ba-line bg-ba-surface'>
              <Suspense
                fallback={
                  <span role='status' aria-busy='true'>
                    <Skeleton className='absolute inset-0 rounded-none' />
                    <span className='sr-only'>Loading the map…</span>
                  </span>
                }
              >
                <TownsMap />
              </Suspense>
            </div>
            <p className='text-[13px] text-ba-muted'>
              Click a town to open its page. Boundaries via OpenStreetMap
              contributors (ODbL).{' '}
              <Link
                to='/map'
                className='font-semibold text-ba-blue hover:underline'
              >
                Open the full Aklan map
              </Link>
            </p>
          </div>
        ) : null}

        <ul
          className={cn(
            'grid gap-3 md:grid-cols-2 md:gap-x-6 md:gap-y-8 lg:grid-cols-3',
            view === 'map' && 'md:hidden'
          )}
        >
          {towns.map((t, i) => (
            <li
              key={t.slug}
              className={cn('flex', !showAll && i >= 6 && 'hidden md:flex')}
            >
              <TownCard town={t} className='w-full' />
            </li>
          ))}
          <li className='hidden md:flex'>
            <Link
              to='/map'
              className='group flex w-full items-center gap-3.5 rounded-2xl border border-ba-blue-line bg-ba-blue-weak p-4'
            >
              <span
                className='flex size-14 shrink-0 items-center justify-center rounded-[14px] bg-ba-blue text-white'
                aria-hidden='true'
              >
                <MapIcon className='size-[26px]' />
              </span>
              <span className='flex min-w-0 flex-1 flex-col gap-1'>
                <span className='text-base font-bold text-ba-ink group-hover:text-ba-blue'>
                  See every spot on the map
                </span>
                <span className='text-[13px] leading-[18px] text-ba-muted'>
                  Beaches, falls, caves and churches across {config.lgu.name}
                </span>
              </span>
              <ArrowRightIcon
                className='size-5 shrink-0 text-ba-blue'
                aria-hidden='true'
              />
            </Link>
          </li>
        </ul>

        {!showAll && (
          <button
            type='button'
            onClick={() => setShowAll(true)}
            className={cn(buttonSecondary, 'w-full py-3 text-[15px] md:hidden')}
          >
            See all {towns.length} towns
            <ChevronDownIcon className='size-4' aria-hidden='true' />
          </button>
        )}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Where to stay + Getting here                                               */
/* -------------------------------------------------------------------------- */

function AreaBox({
  name,
  count,
  href,
  areas,
}: {
  name: string;
  count: number;
  href: string;
  areas: { label: string; count: number }[];
}) {
  return (
    <div className='flex flex-col gap-3 rounded-xl border-white/14 bg-white/7 md:rounded-2xl md:border md:p-[18px]'>
      <Link
        to={href}
        className='group flex items-center justify-between gap-3 rounded-xl px-4 py-3.5 md:p-0'
      >
        <span className='flex items-center gap-2 text-base font-bold text-white md:text-[17px]'>
          <BedIcon
            className='hidden size-[18px] text-ba-gold md:block'
            aria-hidden='true'
          />
          {name}
        </span>
        <span className='flex items-center gap-1 text-sm font-semibold whitespace-nowrap text-white/80 group-hover:underline md:text-white'>
          {count} places
          <ChevronRightIcon className='size-4 md:hidden' aria-hidden='true' />
          <ArrowRightIcon
            className='hidden size-4 md:block'
            aria-hidden='true'
          />
        </span>
      </Link>
      <ul className='hidden flex-wrap gap-2 md:flex'>
        {areas.map(a => (
          <li
            key={a.label}
            className='rounded-full bg-white/10 px-2.5 py-[5px] text-[13px] font-medium text-ba-notice-link'
          >
            {a.label} · {a.count}
          </li>
        ))}
      </ul>
    </div>
  );
}

function StayAndGettingHere() {
  return (
    <section
      aria-label='Where to stay and getting here'
      className='pb-6 md:pt-4 md:pb-20'
    >
      <div className='ba-container grid gap-6 lg:grid-cols-2'>
        <div className='flex flex-col gap-4 rounded-[20px] bg-ba-navy p-5 md:gap-[18px] md:rounded-3xl md:p-8'>
          <p className='text-xs font-bold tracking-[1.04px] text-ba-gold uppercase md:text-[13px]'>
            Where to stay
          </p>
          <h2 className='text-2xl leading-8 font-extrabold tracking-[-0.3px] text-white md:text-[30px] md:leading-9'>
            {stays.total} DOT-listed places
            <span className='hidden md:inline'> to stay</span>
          </h2>
          <p className='hidden text-[15px] leading-[22px] text-ba-notice-text md:block'>
            From the Provincial Government’s list of accommodation
            establishments, each pinned on a map.
          </p>
          <AreaBox
            name='Boracay Island'
            count={stays.boracay.total}
            href='/tourism/accommodations/boracay'
            areas={stays.boracay.areas.slice(0, 5)}
          />
          <AreaBox
            name='Mainland Aklan'
            count={stays.mainland.total}
            href='/tourism/accommodations/mainland'
            areas={stays.mainland.towns.slice(0, 4)}
          />
          <Link
            to='/tourism/accommodations/boracay'
            className='hidden w-fit items-center gap-2 rounded-[10px] bg-ba-gold px-5 py-3 text-[15px] font-semibold text-ba-navy transition-colors hover:bg-[#ffd25c] md:inline-flex'
          >
            Browse places to stay
            <ArrowRightIcon className='size-4' aria-hidden='true' />
          </Link>
        </div>

        <div
          id='getting-here'
          className='hidden scroll-mt-20 flex-col gap-[18px] rounded-3xl border border-ba-line bg-white p-8 md:flex'
        >
          <p className='text-[13px] font-bold tracking-[1.04px] text-ba-blue uppercase'>
            Getting here
          </p>
          <h2 className='text-[30px] leading-9 font-extrabold tracking-[-0.3px] text-ba-ink'>
            Two airports, then a short boat ride
          </h2>
          <ol className='flex flex-col gap-[18px]'>
            {[
              [
                'Fly into Caticlan (MPH) or Kalibo (KLO)',
                'Caticlan is a few minutes from the jetty port. Kalibo International has more flights and is about 1.5–2 hours away by road.',
              ],
              [
                'Cross from Caticlan Jetty Port',
                'Boats run to Cagban Port on Boracay. Keep your hotel booking ready to show.',
              ],
              [
                'Get around by e-trike',
                'Tricycles and e-trikes run along the island’s main road.',
              ],
            ].map(([title, text], i) => (
              <li key={title} className='flex items-start gap-3.5'>
                <span className='flex size-8 shrink-0 items-center justify-center rounded-full bg-ba-blue-weak text-[15px] font-bold text-ba-blue'>
                  {i + 1}
                </span>
                <span className='flex flex-col gap-[3px]'>
                  <span className='text-base font-bold text-ba-ink'>
                    {title}
                  </span>
                  <span className='text-sm leading-[21px] text-ba-muted'>
                    {text}
                  </span>
                </span>
              </li>
            ))}
          </ol>
          <div className='flex flex-wrap items-center gap-3 rounded-[14px] bg-ba-surface px-4 py-3.5'>
            <PlaneIcon
              className='size-[18px] shrink-0 text-ba-blue'
              aria-hidden='true'
            />
            <p className='min-w-0 flex-1 text-sm font-medium text-ba-body'>
              Departures and arrivals for Kalibo (KLO) and Caticlan (MPH)
            </p>
            <ArrowLink to={gettingHereHref} className='text-sm'>
              Live schedule
            </ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Help + contribute                                                          */
/* -------------------------------------------------------------------------- */

function HelpStrip() {
  return (
    <section aria-label='Help while travelling' className='ba-container'>
      {/* Phone: one tappable strip */}
      <a
        href={emergencyHotlinesUrl}
        target='_blank'
        rel='noreferrer'
        className='flex items-center gap-3 rounded-2xl border border-[#fecdca] bg-[#fef3f2] p-4 md:hidden'
      >
        <span
          className='flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-ba-red-weak text-ba-red'
          aria-hidden='true'
        >
          <PhoneIcon className='size-5' />
        </span>
        <span className='flex min-w-0 flex-1 flex-col'>
          <span className='text-base font-bold text-ba-ink'>
            Need help? Call 911
          </span>
          <span className='text-[13px] text-ba-muted'>
            Tourist police, hospitals, coast guard
          </span>
        </span>
        <ChevronRightIcon
          className='size-5 shrink-0 text-ba-red'
          aria-hidden='true'
        />
      </a>

      <div className='hidden items-center gap-5 rounded-[20px] border border-[#fecdca] bg-[#fef3f2] px-8 py-6 md:flex'>
        <span
          className='flex size-12 shrink-0 items-center justify-center rounded-xl bg-ba-red-weak text-ba-red'
          aria-hidden='true'
        >
          <PhoneIcon className='size-[22px]' />
        </span>
        <div className='flex min-w-0 flex-1 flex-col gap-1'>
          <h2 className='text-lg font-bold text-ba-ink'>
            Need help while travelling?
          </h2>
          <p className='text-[15px] leading-[22px] text-ba-muted'>
            Call 911 for emergencies. {config.lgu.name}’s tourist police,
            hospitals and coast guard numbers are on the hotlines page.
          </p>
        </div>
        <a
          href={emergencyHotlinesUrl}
          target='_blank'
          rel='noreferrer'
          className={buttonSecondary}
        >
          <PhoneIcon className='size-[18px]' aria-hidden='true' />
          Emergency hotlines
        </a>
      </div>
    </section>
  );
}

function Contribute({ shownPhotos }: { shownPhotos: Photo[] }) {
  return (
    <section
      aria-labelledby='contribute-title'
      className='ba-container flex flex-col gap-5 pt-10 pb-12 md:flex-row md:items-center md:gap-4 md:pt-14 md:pb-[72px]'
    >
      <div className='flex min-w-0 flex-1 flex-col gap-2'>
        <h2
          id='contribute-title'
          className='text-xl font-extrabold tracking-[-0.12px] text-ba-ink md:text-2xl'
        >
          Have photos of {config.lgu.name}? Help finish this page.
        </h2>
        <p className='text-[15px] leading-[23px] text-ba-muted'>
          Photos, opening hours and entrance fees are added by volunteers.
          Attraction, festival and product details are adapted from the official{' '}
          <a
            href='https://aklan.gov.ph/tourism/'
            target='_blank'
            rel='noreferrer'
            className='text-ba-blue hover:underline'
          >
            Aklan Provincial Government tourism pages
          </a>
          .
        </p>
        <PhotoCredits photos={shownPhotos} />
      </div>
      <div className='flex flex-wrap gap-3 md:flex-nowrap'>
        <Link
          to='/contribute'
          className={cn(buttonPrimary, 'px-5 py-3 text-[15px]')}
        >
          <CameraIcon className='size-[18px]' aria-hidden='true' />
          Share a photo
        </Link>
        <a
          href={suggestFixUrl}
          target='_blank'
          rel='noreferrer'
          className={cn(buttonSecondary, 'px-5 py-3 text-[15px]')}
        >
          Suggest a fix
        </a>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function TourismIndex() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { hash } = useLocation();
  const [query, setQuery] = useState(() => params.get('q') ?? '');
  const [interest, setInterest] = useState<InterestId | null>(() => {
    const t = params.get('type');
    return isInterest(t) ? t : null;
  });

  const shownPhotos = useMemo(
    () =>
      Array.from(
        new Set<Photo>([
          photos['hero-2'],
          photos['boracay-3'],
          ...topPlaces.map(p => photos[p.photo]),
          photos['atiatihan-1'],
          ...towns.map(t => t.photo),
        ])
      ),
    []
  );

  const syncUrl = (q: string, type: InterestId | null) => {
    const next = new URLSearchParams();
    if (q.trim()) next.set('q', q.trim());
    if (type) next.set('type', type);
    // Keep the #section so the app's hash scrolling does not jump to the top
    const search = next.toString();
    navigate(
      { search: search ? `?${search}` : '', hash },
      { replace: true, preventScrollReset: true }
    );
  };

  const scrollToResults = () =>
    window.setTimeout(
      () =>
        document
          .getElementById('search-results')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      30
    );

  const active = query.trim() !== '' || interest !== null;

  return (
    <div>
      <Hero
        query={query}
        interest={interest}
        onQueryChange={setQuery}
        onSubmit={() => {
          syncUrl(query, interest);
          if (active) scrollToResults();
        }}
        onInterest={id => {
          const next = interest === id ? null : id;
          setInterest(next);
          syncUrl(query, next);
        }}
      />
      {active && (
        <TourismSearchResults
          key={`${query}|${interest}`}
          query={query}
          interest={interest}
          onClear={() => {
            setQuery('');
            setInterest(null);
            syncUrl('', null);
          }}
        />
      )}
      <PlanYourTrip />
      <TopPlaces />
      <FestivalCalendar />
      <ExploreByTown />
      <StayAndGettingHere />
      <HelpStrip />
      <Contribute shownPhotos={shownPhotos} />
    </div>
  );
}
