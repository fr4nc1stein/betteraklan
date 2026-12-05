import { FC, ReactNode, useEffect, useState } from 'react';

import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';

import {
  ArrowRightIcon,
  BedIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  CloudRainIcon,
  ExternalLinkIcon,
  GlobeIcon,
  LucideIcon,
  MapIcon,
  MapPinIcon,
  PhoneIcon,
  PlaneIcon,
  SparklesIcon,
  UtensilsIcon,
} from 'lucide-react';

import {
  NotListed,
  PageHead,
  PhotoCredits,
  buttonSecondary,
} from '@/components/site';

import { config } from '@/lib/lguConfig';
import { cn } from '@/lib/utils';

import { emergencyHotlinesUrl } from '@/data/navigation';
import { Photo, photoCredit } from '@/data/photos';
import {
  SpotKind,
  Town,
  TownFestival,
  airports,
  monthShort,
  stays as allStays,
  townBySlug,
  towns,
} from '@/data/tourism/towns';

import { HeroBreadcrumbs } from './components/HeroBreadcrumbs';
import { PlacePhoto } from './components/kinds';
import { SpotRow } from './components/SpotRow';
import { TownCard } from './components/TownCard';
import { exploreHref } from './components/tourismNav';

const SPOTS_SHOWN = 5;
const gettingHereHref = config.features.airports
  ? '/tourism/getting-here'
  : '/tourism#getting-here';
const suggestFixUrl = `${config.portal.githubUrl}/issues/new`;

const KIND_FILTERS: { kind: SpotKind; label: string }[] = [
  { kind: 'beach', label: 'Beaches' },
  { kind: 'falls', label: 'Falls' },
  { kind: 'cave', label: 'Caves' },
  { kind: 'hills', label: 'Hills' },
  { kind: 'nature', label: 'Nature' },
  { kind: 'river', label: 'Rivers' },
  { kind: 'heritage', label: 'Heritage' },
  { kind: 'culture', label: 'Culture' },
];

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

const staysHref = (town: Town) =>
  town.stays.boracay > 0
    ? '/tourism/accommodations/boracay'
    : '/tourism/accommodations/mainland';

const isExternal = (href: string) => /^https?:\/\//.test(href);

/* -------------------------------------------------------------------------- */
/* Scroll spy for the "On this page" tabs                                     */
/* -------------------------------------------------------------------------- */

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join(',');

  useEffect(() => {
    const sectionIds = key.split(',');
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(e => {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        });
        const first = sectionIds.find(id => visible.has(id));
        if (first) setActive(first);
      },
      { rootMargin: '-140px 0px -45% 0px' }
    );
    sectionIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [key]);

  return active;
}

/* -------------------------------------------------------------------------- */
/* Hero                                                                       */
/* -------------------------------------------------------------------------- */

function TownHero({ town }: { town: Town }) {
  const facts: { icon: LucideIcon; label: string; phone?: string }[] = [
    { icon: MapPinIcon, label: plural(town.spots.length, 'spot') },
    { icon: SparklesIcon, label: plural(town.festivals.length, 'festival') },
    ...(town.products.length > 0
      ? [{ icon: UtensilsIcon, label: 'Local food' }]
      : []),
    ...(town.stays.total > 0
      ? [
          {
            icon: BedIcon,
            label: `${town.stays.total} ${town.stays.total === 1 ? 'place' : 'places'} to stay`,
            phone: plural(town.stays.total, 'stay'),
          },
        ]
      : []),
  ];

  return (
    <section className='relative isolate overflow-hidden bg-ba-navy text-white'>
      <img
        src={town.photo.src}
        srcSet={town.photo.srcSet}
        sizes='100vw'
        alt=''
        title={photoCredit(town.photo)}
        className='absolute inset-0 -z-20 size-full object-cover'
      />
      <div
        className='absolute inset-0 -z-10 bg-gradient-to-b from-[rgba(11,27,63,0.15)] to-[rgba(11,27,63,0.88)]'
        aria-hidden='true'
      />
      <div className='ba-container flex min-h-[360px] flex-col justify-end gap-3 pt-12 pb-5 md:min-h-[440px] md:gap-5 md:pt-10 md:pb-11'>
        <Link
          to='/tourism#towns'
          className='flex w-fit items-center gap-1.5 text-sm font-semibold text-white md:hidden'
        >
          <ChevronLeftIcon className='size-4' aria-hidden='true' />
          All towns
        </Link>
        <HeroBreadcrumbs
          className='hidden md:block'
          items={[
            { label: 'Tourism', href: '/tourism' },
            { label: 'Towns', href: '/tourism#towns' },
            { label: town.name },
          ]}
        />
        <div className='flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10'>
          <div className='flex max-w-[760px] flex-col gap-3'>
            <h1 className='text-[44px] leading-[50px] font-extrabold tracking-[-1px] md:text-[64px] md:leading-[68px] md:tracking-[-1.6px]'>
              {town.name}
            </h1>
            <p className='text-[15px] leading-[23px] text-white/90 md:text-[19px] md:leading-7'>
              {town.tagline}
            </p>
            <ul className='flex flex-wrap gap-2 pt-1'>
              {facts.map(f => {
                const Icon = f.icon;
                return (
                  <li
                    key={f.label}
                    className='flex items-center gap-1.5 rounded-full border border-white/25 bg-white/14 px-2.5 py-1 text-[13px] font-medium text-white md:px-3 md:py-[7px] md:text-sm'
                  >
                    <Icon
                      className='hidden size-[15px] md:block'
                      aria-hidden='true'
                    />
                    <span className='md:hidden'>{f.phone ?? f.label}</span>
                    <span className='hidden md:inline'>{f.label}</span>
                  </li>
                );
              })}
              <li className='hidden items-center gap-1.5 rounded-full border border-white/25 bg-white/14 px-3 py-[7px] text-sm font-medium text-white md:flex'>
                <PlaneIcon className='size-[15px]' aria-hidden='true' />
                Nearest airport: {airports[town.airport].name}
              </li>
            </ul>
          </div>
          <div className='hidden shrink-0 gap-2.5 md:flex'>
            <Link
              to={exploreHref({ town: town.slug })}
              className='inline-flex items-center gap-2 rounded-[10px] bg-white px-5 py-3 text-[15px] font-semibold whitespace-nowrap text-ba-navy transition-colors hover:bg-ba-blue-weak'
            >
              <MapIcon className='size-[18px]' aria-hidden='true' />
              See {town.name} on the map
            </Link>
            <Link
              to={staysHref(town)}
              className='inline-flex items-center gap-2 rounded-[10px] border border-white/35 bg-white/12 px-5 py-3 text-[15px] font-semibold whitespace-nowrap text-white transition-colors hover:bg-white/20'
            >
              <BedIcon className='size-[18px]' aria-hidden='true' />
              Places to stay
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* On this page                                                               */
/* -------------------------------------------------------------------------- */

function OnThisPage({ town }: { town: Town }) {
  const tabs = [
    { id: 'spots', label: `Spots (${town.spots.length})` },
    { id: 'festivals', label: `Festivals (${town.festivals.length})` },
    { id: 'food', label: 'Food & products', phone: 'Food' },
    { id: 'plan', label: 'Getting here' },
  ];
  const active = useActiveSection(tabs.map(t => t.id));

  return (
    <nav aria-label='On this page' className='border-b border-ba-line bg-white'>
      <ul className='ba-container flex gap-2 overflow-x-auto py-3 [scrollbar-width:none] md:gap-1 md:py-0 [&::-webkit-scrollbar]:hidden'>
        {tabs.map(tab => {
          const current = active === tab.id;
          return (
            <li key={tab.id} className='flex shrink-0'>
              <Link
                to={`#${tab.id}`}
                aria-current={current ? 'location' : undefined}
                className={cn(
                  'relative flex items-center rounded-full px-4 py-2 text-[15px] whitespace-nowrap transition-colors md:rounded-none md:px-3.5 md:py-4',
                  current
                    ? 'bg-ba-ink font-semibold text-white md:bg-transparent md:text-ba-blue'
                    : 'bg-ba-surface font-medium text-ba-ink hover:text-ba-blue md:bg-transparent md:text-ba-body'
                )}
              >
                <span className='md:hidden'>{tab.phone ?? tab.label}</span>
                <span className='hidden md:inline'>{tab.label}</span>
                {current && (
                  <span
                    className='absolute inset-x-0 bottom-0 hidden h-0.5 bg-ba-blue md:block'
                    aria-hidden='true'
                  />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* -------------------------------------------------------------------------- */
/* Sections                                                                   */
/* -------------------------------------------------------------------------- */

const SectionTitle: FC<{ id: string; title: string; count?: number }> = ({
  id,
  title,
  count,
}) => (
  <div className='flex items-center gap-2.5'>
    <h2
      id={id}
      className='text-[26px] leading-8 font-extrabold tracking-[-0.28px] text-ba-ink md:text-[28px] md:leading-[34px]'
    >
      {title}
    </h2>
    {count !== undefined && (
      <span className='hidden rounded-full bg-ba-surface px-2.5 py-[3px] text-sm font-bold text-ba-muted md:inline'>
        {count}
      </span>
    )}
  </div>
);

function SpotsSection({ town }: { town: Town }) {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<SpotKind | 'all'>('all');
  const [showAll, setShowAll] = useState(false);

  // A link to one spot (e.g. from Top places) opens the full list so the
  // target exists for the app's hash scrolling.
  const [seenHash, setSeenHash] = useState<string | null>(null);
  if (hash !== seenHash) {
    setSeenHash(hash);
    const index = town.spots.findIndex(s => `#${s.id}` === hash);
    if (index >= 0) {
      setFilter('all');
      if (index >= SPOTS_SHOWN) setShowAll(true);
    }
  }

  const kinds = KIND_FILTERS.map(f => ({
    ...f,
    count: town.spots.filter(s => s.kind === f.kind).length,
  })).filter(f => f.count > 0);

  const filtered =
    filter === 'all' ? town.spots : town.spots.filter(s => s.kind === filter);
  const shown = showAll ? filtered : filtered.slice(0, SPOTS_SHOWN);

  const choose = (next: SpotKind | 'all') => {
    setFilter(next);
    setShowAll(false);
    if (hash.startsWith('#spot-'))
      navigate({ hash: '' }, { replace: true, preventScrollReset: true });
  };

  const chip = (active: boolean) =>
    cn(
      'shrink-0 rounded-full border px-3.5 py-[7px] text-[13px] font-semibold whitespace-nowrap transition-colors',
      active
        ? 'border-ba-ink bg-ba-ink text-white'
        : 'border-ba-line bg-white text-ba-body hover:border-ba-blue-line hover:bg-ba-blue-weak'
    );

  return (
    <section
      id='spots'
      aria-labelledby='spots-title'
      className='order-1 flex scroll-mt-24 flex-col gap-5'
    >
      <div className='flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-6'>
        <SectionTitle
          id='spots-title'
          title='Spots & attractions'
          count={town.spots.length}
        />
        {kinds.length > 1 && (
          <div
            role='group'
            aria-label='Filter spots'
            className='-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:flex-wrap md:justify-end md:px-0 [&::-webkit-scrollbar]:hidden'
          >
            <button
              type='button'
              aria-pressed={filter === 'all'}
              onClick={() => choose('all')}
              className={chip(filter === 'all')}
            >
              All
            </button>
            {kinds.map(k => (
              <button
                key={k.kind}
                type='button'
                aria-pressed={filter === k.kind}
                onClick={() => choose(k.kind)}
                className={chip(filter === k.kind)}
                aria-label={`${k.label}, ${k.count}`}
              >
                {k.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <ul className='flex flex-col gap-4 md:gap-5'>
        {shown.map((spot, i) => (
          <li key={spot.id}>
            <SpotRow spot={spot} town={town.slug} priority={i === 0} />
          </li>
        ))}
      </ul>

      {filtered.length > SPOTS_SHOWN && (
        <button
          type='button'
          onClick={() => setShowAll(s => !s)}
          aria-expanded={showAll}
          className={cn(
            buttonSecondary,
            'w-full px-5 py-3 text-[15px] md:w-fit'
          )}
        >
          {showAll ? (
            <>
              Show fewer
              <ChevronUpIcon className='size-4' aria-hidden='true' />
            </>
          ) : (
            <>
              Show all {filtered.length} spots
              <ChevronDownIcon className='size-4' aria-hidden='true' />
            </>
          )}
        </button>
      )}
    </section>
  );
}

function DateBox({ festival }: { festival: TownFestival }) {
  const date = festival.date;
  const base =
    'flex size-14 shrink-0 flex-col items-center justify-center rounded-xl border border-[#f9dbc3] bg-white leading-tight whitespace-nowrap md:size-[72px]';
  if (!date)
    return (
      <span
        className={cn(base, 'text-[11px] font-bold text-ba-rust')}
        aria-label='Date to be confirmed'
      >
        <span>DATE</span>
        <span>TBC</span>
      </span>
    );
  if (date.months.length > 1 || !date.day)
    return (
      <span
        className={cn(base, 'text-[13px] font-bold text-ba-rust uppercase')}
        aria-label={date.label}
      >
        {date.months.map(m => (
          <span key={m}>{monthShort(m)}</span>
        ))}
      </span>
    );
  const long = date.day.length > 5;
  return (
    <span className={base} aria-label={date.label}>
      <span className='text-xs font-bold text-ba-rust uppercase md:text-[13px]'>
        {monthShort(date.months[0])}
      </span>
      <span
        className={cn(
          'font-extrabold text-ba-ink',
          long
            ? 'text-[11px] md:text-[13px]'
            : date.day.length > 2
              ? 'text-sm md:text-[17px]'
              : 'text-lg md:text-2xl'
        )}
      >
        {date.day}
      </span>
    </span>
  );
}

function FestivalCard({
  festival,
  town,
}: {
  festival: TownFestival;
  town: string;
}) {
  const [open, setOpen] = useState(false);
  const long = festival.description.length > 150;
  return (
    <article
      id={festival.id}
      className='flex items-start gap-3 rounded-2xl border border-[#f9dbc3] bg-ba-warm p-3 md:gap-4 md:p-[18px]'
    >
      <DateBox festival={festival} />
      <div className='flex min-w-0 flex-1 flex-col gap-1 md:gap-1.5'>
        <h3 className='text-base font-bold text-ba-ink md:text-lg'>
          {festival.title}
        </h3>
        <p
          className={cn(
            'text-sm leading-[21px] text-ba-muted',
            !open && 'line-clamp-2 md:line-clamp-3'
          )}
        >
          {festival.description}
        </p>
        {long && (
          <button
            type='button'
            onClick={() => setOpen(o => !o)}
            aria-expanded={open}
            className='w-fit text-[13px] font-semibold text-ba-blue hover:underline'
          >
            {open ? 'Show less' : 'Read more'}
          </button>
        )}
        {festival.mapId && (
          <Link
            to={exploreHref({ town, sel: festival.mapId })}
            className='inline-flex w-fit items-center gap-1.5 text-[13px] font-semibold text-ba-blue hover:underline'
          >
            <MapIcon className='size-[15px]' aria-hidden='true' />
            See on map
          </Link>
        )}
      </div>
    </article>
  );
}

function FestivalsSection({ town }: { town: Town }) {
  return (
    <section
      id='festivals'
      aria-labelledby='festivals-title'
      className='order-3 flex scroll-mt-24 flex-col gap-4 md:gap-5'
    >
      <SectionTitle
        id='festivals-title'
        title='Festivals & events'
        count={town.festivals.length}
      />
      {town.festivals.length === 0 ? (
        <p className='rounded-2xl border border-ba-line p-4 text-sm'>
          <NotListed
            label='No festivals listed yet'
            issueTitle={`Tourism: add festivals for ${town.name}`}
          />
        </p>
      ) : (
        <ul className='grid gap-3 md:grid-cols-2 md:gap-5'>
          {town.festivals.map(f => (
            <li key={f.id} className='flex [&>article]:w-full'>
              <FestivalCard festival={f} town={town.slug} />
            </li>
          ))}
        </ul>
      )}
      <a
        href={town.sourceUrl}
        target='_blank'
        rel='noreferrer'
        className='inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-ba-blue hover:underline'
      >
        More on {town.name}’s provincial tourism page
        <ExternalLinkIcon className='size-4' aria-hidden='true' />
      </a>
    </section>
  );
}

function FoodSection({ town }: { town: Town }) {
  return (
    <section
      id='food'
      aria-labelledby='food-title'
      className='order-4 flex scroll-mt-24 flex-col gap-4 md:gap-5'
    >
      <SectionTitle id='food-title' title='Food & local products' />
      {town.products.length === 0 ? (
        <p className='rounded-2xl border border-ba-line p-4 text-sm'>
          <NotListed
            label='No local food or products listed yet'
            issueTitle={`Tourism: add local food and products for ${town.name}`}
          />
        </p>
      ) : (
        <ul className='grid gap-3 md:grid-cols-2 md:gap-5'>
          {town.products.map(p => (
            <li
              key={p.id}
              className='flex items-center gap-3.5 rounded-2xl border border-ba-line bg-white p-3'
            >
              <PlacePhoto
                kind='food'
                compact
                className='size-[84px] shrink-0 rounded-xl'
              />
              <div className='flex min-w-0 flex-col gap-1'>
                <h3 className='text-[17px] font-bold text-ba-ink'>{p.title}</h3>
                <p
                  className='line-clamp-3 text-sm leading-5 text-ba-muted'
                  title={p.description}
                >
                  {p.description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Plan your visit (sidebar on desktop, after spots on phones)                */
/* -------------------------------------------------------------------------- */

interface PlanItem {
  icon: LucideIcon;
  title: string;
  text: string;
  phoneText: string;
  link: string;
  href: string;
  desktopOnly?: boolean;
  extra?: ReactNode;
}

function planItems(town: Town): PlanItem[] {
  const airport = airports[town.airport];
  const s = town.stays;
  const staysItem: PlanItem =
    s.total > 0
      ? {
          icon: BedIcon,
          title: `${s.total} DOT-listed ${s.total === 1 ? 'place' : 'places'} to stay`,
          text:
            s.boracay > 0
              ? `${s.boracay} on Boracay and ${s.mainland} on the ${town.name} mainland.`
              : `From the provincial list of accommodation establishments in ${town.name}.`,
          phoneText:
            s.boracay > 0
              ? `${s.boracay} on Boracay, ${s.mainland} on the mainland`
              : `In ${town.name}`,
          link: 'Browse places to stay',
          href: staysHref(town),
        }
      : {
          icon: BedIcon,
          title: 'Places to stay',
          text: `None in ${town.name} on the provincial list yet. ${allStays.mainland.towns[0]?.label ?? 'Kalibo'} has the most on the mainland.`,
          phoneText: 'None listed in town yet',
          link: 'Browse places to stay',
          href: staysHref(town),
          extra: (
            <NotListed
              className='text-[13px]'
              issueTitle={`Tourism: add places to stay in ${town.name}`}
            />
          ),
        };

  return [
    {
      icon: PlaneIcon,
      title: `Fly into ${airport.name}`,
      text: airport.note,
      phoneText: airport.note.split('.')[0],
      link: 'Flight schedule',
      href: gettingHereHref,
    },
    staysItem,
    {
      icon: CloudRainIcon,
      title: `Weather in ${town.name}`,
      text: 'Check the forecast and sea advisories before boat trips.',
      phoneText: 'Forecast and sea advisories',
      link: '5-day forecast',
      href: '/data/weather',
      desktopOnly: true,
    },
    {
      icon: PhoneIcon,
      title: 'Emergency & tourist help',
      text: 'Call 911, or see police, hospital and coast guard numbers.',
      phoneText: 'Call 911 or see hotlines',
      link: 'Hotlines',
      href: emergencyHotlinesUrl,
    },
  ];
}

function PlanYourVisit({ town }: { town: Town }) {
  return (
    <div
      id='plan'
      className='scroll-mt-24 rounded-[20px] border border-ba-line bg-white p-4 shadow-[0_8px_12px_rgba(10,23,51,0.06)] md:p-[22px]'
    >
      <h2 className='pb-1 text-xl font-extrabold text-ba-ink'>
        Plan your visit
      </h2>
      <ul>
        {planItems(town).map(item => {
          const Icon = item.icon;
          const body = (
            <>
              <span
                className='flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-ba-blue-weak text-ba-blue'
                aria-hidden='true'
              >
                <Icon className='size-[18px]' />
              </span>
              <span className='flex min-w-0 flex-1 flex-col gap-[3px]'>
                <span className='text-[15px] font-bold text-ba-ink group-hover:text-ba-blue'>
                  {item.title}
                </span>
                <span className='text-[13px] leading-[19px] text-ba-muted md:hidden'>
                  {item.phoneText}
                </span>
                <span className='hidden text-[13px] leading-[19px] text-ba-muted md:block'>
                  {item.text}
                </span>
                <span className='hidden items-center gap-1.5 text-[13px] font-semibold text-ba-blue group-hover:underline md:inline-flex'>
                  {item.link}
                  <ArrowRightIcon className='size-4' aria-hidden='true' />
                </span>
              </span>
              <ChevronRightIcon
                className='size-[18px] shrink-0 self-center text-ba-faint md:hidden'
                aria-hidden='true'
              />
            </>
          );
          const cls =
            'group flex items-start gap-3 border-t border-ba-line py-3.5';
          return (
            <li
              key={item.title}
              className={cn(item.desktopOnly && 'hidden md:block')}
            >
              {isExternal(item.href) ? (
                <a
                  href={item.href}
                  target='_blank'
                  rel='noreferrer'
                  className={cls}
                >
                  {body}
                </a>
              ) : (
                <Link to={item.href} className={cls}>
                  {body}
                </Link>
              )}
              {item.extra && <p className='-mt-2 pb-3 pl-12'>{item.extra}</p>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const PINS = [
  'top-[22%] left-[63%]',
  'top-[46%] left-[68%]',
  'top-[60%] left-[28%]',
  'top-[75%] left-[18%]',
  'top-[83%] left-[50%]',
];

function MapCard({ town }: { town: Town }) {
  return (
    <Link
      to={exploreHref({ town: town.slug })}
      className='group hidden overflow-hidden rounded-[20px] border border-ba-line bg-white lg:block'
    >
      <span
        className='relative block h-[200px] overflow-hidden bg-[#dbeafe]'
        aria-hidden='true'
      >
        <span className='absolute top-[35%] -left-[16%] h-[90%] w-[80%] rounded-[50%] bg-[#e7f3dc]' />
        <span className='absolute top-[10%] left-[56%] h-[60%] w-[19%] rounded-[50%] bg-[#f6f0d9]' />
        <span className='absolute top-[75%] left-[40%] h-[60%] w-[69%] rounded-[50%] bg-[#e7f3dc]' />
        {PINS.slice(
          0,
          Math.max(1, Math.min(PINS.length, town.spots.length))
        ).map(pos => (
          <MapPinIcon
            key={pos}
            className={cn('absolute size-[22px] text-ba-blue', pos)}
          />
        ))}
      </span>
      <span className='flex items-center justify-between gap-3 px-[18px] py-3.5'>
        <span className='text-[15px] font-bold text-ba-ink'>
          {plural(town.spots.length, 'spot')} on the map
        </span>
        <span className='inline-flex items-center gap-1.5 text-sm font-semibold text-ba-blue group-hover:underline'>
          Open map
          <ArrowRightIcon className='size-4' aria-hidden='true' />
        </span>
      </span>
    </Link>
  );
}

function ProfileCard({ town }: { town: Town }) {
  return (
    <Link
      to={town.profileUrl}
      className='group hidden items-center gap-3 rounded-2xl bg-ba-surface px-[18px] py-4 lg:flex'
    >
      <GlobeIcon className='size-5 shrink-0 text-ba-muted' aria-hidden='true' />
      <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
        <span className='text-[15px] font-bold text-ba-ink group-hover:text-ba-blue'>
          Municipality of {town.name}
        </span>
        <span className='text-[13px] text-ba-muted'>
          Officials, offices and contacts
        </span>
      </span>
      <ArrowRightIcon
        className='size-[18px] shrink-0 text-ba-muted'
        aria-hidden='true'
      />
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

function TownView({ town }: { town: Town }) {
  const index = towns.findIndex(t => t.slug === town.slug);
  const prev = towns[(index - 1 + towns.length) % towns.length];
  const next = towns[(index + 1) % towns.length];
  const shownPhotos: Photo[] = Array.from(
    new Set([
      town.photo,
      ...town.spots.flatMap(s => (s.photo ? [s.photo] : [])),
    ])
  );

  return (
    <div>
      <TownHero town={town} />
      <OnThisPage town={town} />

      <div className='ba-container flex flex-col gap-10 py-8 md:gap-14 md:py-12 lg:flex-row lg:items-start lg:gap-12'>
        {/* Main column; on phones its sections interleave with the sidebar */}
        <div className='contents lg:flex lg:min-w-0 lg:flex-1 lg:flex-col lg:gap-14'>
          <SpotsSection town={town} />
          <FestivalsSection town={town} />
          <FoodSection town={town} />

          <div className='order-5 flex flex-col gap-1 text-[13px] leading-5 text-ba-faint'>
            <p>
              Adapted from the official{' '}
              <a
                href={town.sourceUrl}
                target='_blank'
                rel='noreferrer'
                className='text-ba-blue hover:underline'
              >
                Aklan Provincial Government tourism page for {town.name}
              </a>
              . Spotted a mistake or have a photo?{' '}
              <a
                href={suggestFixUrl}
                target='_blank'
                rel='noreferrer'
                className='text-ba-blue hover:underline'
              >
                Suggest a fix
              </a>
              .
            </p>
            <PhotoCredits photos={shownPhotos} />
          </div>

          <nav
            aria-label='Other towns'
            className='order-6 grid grid-cols-2 gap-3 md:gap-5'
          >
            <Link
              to={`/tourism/${prev.slug}`}
              className='group flex items-center gap-3 rounded-2xl border border-ba-line bg-white px-4 py-3.5 transition-colors hover:border-ba-blue-line md:px-5 md:py-[19px]'
            >
              <ChevronLeftIcon
                className='hidden size-5 shrink-0 text-ba-blue md:block'
                aria-hidden='true'
              />
              <span className='flex min-w-0 flex-col'>
                <span className='text-[13px] text-ba-muted'>
                  Previous<span className='hidden md:inline'> town</span>
                </span>
                <span className='truncate text-base font-bold text-ba-blue md:text-lg md:text-ba-ink md:group-hover:text-ba-blue'>
                  {prev.name}
                </span>
              </span>
            </Link>
            <Link
              to={`/tourism/${next.slug}`}
              className='group flex items-center justify-end gap-3 rounded-2xl border border-ba-line bg-white px-4 py-3.5 text-right transition-colors hover:border-ba-blue-line md:px-5 md:py-[19px]'
            >
              <span className='flex min-w-0 flex-col'>
                <span className='text-[13px] text-ba-muted'>
                  Next<span className='hidden md:inline'> town</span>
                </span>
                <span className='truncate text-base font-bold text-ba-blue md:text-lg md:text-ba-ink md:group-hover:text-ba-blue'>
                  {next.name}
                </span>
              </span>
              <ChevronRightIcon
                className='hidden size-5 shrink-0 text-ba-blue md:block'
                aria-hidden='true'
              />
            </Link>
          </nav>
        </div>

        <aside
          aria-label={`Plan your visit to ${town.name}`}
          className='order-2 flex flex-col gap-5 lg:order-none lg:w-[376px] lg:shrink-0'
        >
          <PlanYourVisit town={town} />
          <MapCard town={town} />
          <ProfileCard town={town} />
        </aside>
      </div>
    </div>
  );
}

export default function TourismMunicipalityDetail() {
  const { municipality } = useParams();
  const town = townBySlug(municipality);

  if (!town)
    return (
      <div className='pb-16'>
        <PageHead
          breadcrumbs={[
            { label: 'Tourism', href: '/tourism' },
            { label: 'Town not found' },
          ]}
          title='We could not find that town'
          description={`Pick one of the ${towns.length} towns of ${config.lgu.name} below.`}
        />
        <ul className='ba-container grid gap-3 md:grid-cols-2 lg:grid-cols-3'>
          {towns.map(t => (
            <li key={t.slug} className='flex'>
              <TownCard town={t} className='w-full' />
            </li>
          ))}
        </ul>
      </div>
    );

  return <TownView key={town.slug} town={town} />;
}
