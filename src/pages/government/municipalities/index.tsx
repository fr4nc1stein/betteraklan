import { Suspense, lazy, useMemo, useState } from 'react';

import { Link, useSearchParams } from 'react-router-dom';

import {
  ArrowRightIcon,
  ListIcon,
  MapIcon,
  PhoneIcon,
  UserIcon,
} from 'lucide-react';

import {
  ArrowLink,
  NotListed,
  PageHead,
  PhotoCredits,
  buttonSecondary,
  chipClass,
} from '@/components/site';

import { config } from '@/lib/lguConfig';
import { cn } from '@/lib/utils';

import {
  SearchField,
  SourceLine,
  SuggestLink,
} from '../components/DirectoryUI';
import {
  POPULATION_SOURCE,
  Town,
  formatNumber,
  telHref,
  towns,
} from '../lib/directory';
import TownPhoto from './components/TownPhoto';

const TownsMap = lazy(() => import('./components/TownsMap'));

const TownCard = ({ town, priority }: { town: Town; priority?: boolean }) => {
  const phone = town.phones[0];
  const tel = telHref(phone);
  const townPage = `/government/municipalities/${town.slug}`;
  return (
    <article className='flex flex-col overflow-hidden rounded-[18px] border border-ba-line bg-white transition-shadow hover:shadow-[0_8px_20px_rgba(10,23,51,0.08)]'>
      <Link
        to={townPage}
        tabIndex={-1}
        aria-hidden='true'
        className='group block h-[170px] shrink-0 overflow-hidden bg-ba-line'
      >
        <TownPhoto
          town={town}
          priority={priority}
          className='transition-transform duration-500 group-hover:scale-[1.03]'
        />
      </Link>
      <div className='flex flex-1 flex-col gap-2 px-[18px] pt-4 pb-[18px]'>
        <div className='flex items-center gap-2'>
          <h2 className='text-xl leading-[normal] font-bold text-ba-ink'>
            <Link to={townPage} className='hover:text-ba-blue'>
              {town.name}
            </Link>
          </h2>
          {town.isCapital && (
            <span className='rounded-full bg-ba-blue-weak px-2 py-[3px] text-[11px] font-bold text-ba-blue'>
              Capital
            </span>
          )}
          {town.population && (
            <span className='ml-auto text-[13px] whitespace-nowrap text-ba-muted'>
              {formatNumber(town.population)} people
            </span>
          )}
        </div>
        <p className='flex items-center gap-1.5 text-sm leading-[normal] text-ba-body'>
          <UserIcon
            className='size-[15px] shrink-0 text-ba-faint'
            aria-hidden='true'
          />
          {town.mayor ? (
            <span className='min-w-0'>Mayor {town.mayor}</span>
          ) : (
            <NotListed className='text-[13px]' label='Mayor not listed yet' />
          )}
        </p>
        <p className='flex items-center gap-1.5 text-sm leading-[normal]'>
          <PhoneIcon
            className={cn(
              'size-[15px] shrink-0',
              phone ? 'text-ba-blue' : 'text-ba-faint'
            )}
            aria-hidden='true'
          />
          {phone && tel ? (
            <a
              href={tel}
              className='font-semibold text-ba-blue hover:underline'
              aria-label={`Call ${town.name} town hall: ${phone}`}
            >
              {phone} · town hall
            </a>
          ) : (
            <NotListed label='No number listed yet' className='text-sm' />
          )}
        </p>
        <div className='mt-auto flex flex-wrap gap-x-4 gap-y-2 pt-1.5'>
          <ArrowLink to={townPage} className='text-sm'>
            Town page
          </ArrowLink>
          {config.features.tourism && (
            <ArrowLink to={`/tourism/${town.slug}`} className='text-sm'>
              Things to do
            </ArrowLink>
          )}
        </div>
      </div>
    </article>
  );
};

export default function MunicipalitiesIndex() {
  const [searchParams, setSearchParams] = useSearchParams();
  const view = searchParams.get('view') === 'map' ? 'map' : 'cards';
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const matches = useMemo(
    () =>
      q
        ? towns.filter(t =>
            [t.name, t.mayor, t.note]
              .filter(Boolean)
              .join(' ')
              .toLowerCase()
              .includes(q)
          )
        : towns,
    [q]
  );
  const highlight = useMemo(() => new Set(matches.map(t => t.slug)), [matches]);

  const setView = (next: 'cards' | 'map') =>
    setSearchParams(
      prev => {
        const params = new URLSearchParams(prev);
        if (next === 'map') params.set('view', 'map');
        else params.delete('view');
        return params;
      },
      { replace: true }
    );

  const viewOption = (active: boolean) =>
    cn(
      'inline-flex items-center gap-1.5 rounded-[9px] px-3.5 py-2 text-sm font-semibold transition-colors',
      active
        ? 'bg-white text-ba-ink shadow-[0_1px_1.5px_rgba(10,23,51,0.08)]'
        : 'text-ba-muted hover:text-ba-ink'
    );

  const mapCardHref = config.features.map ? '/map' : undefined;
  const photosShown =
    view === 'cards' ? matches.flatMap(t => (t.photo ? [t.photo] : [])) : [];

  return (
    <>
      <PageHead
        breadcrumbs={[
          { label: 'Government', href: '/government' },
          { label: 'Municipalities' },
        ]}
        title='Municipalities'
        description={`${config.lgu.name}’s ${towns.length} towns: who leads them, how to reach the town hall, and what to see.`}
        actions={
          <div
            role='group'
            aria-label='View'
            className='flex gap-1 rounded-xl bg-ba-surface p-1'
          >
            <button
              type='button'
              aria-pressed={view === 'cards'}
              onClick={() => setView('cards')}
              className={viewOption(view === 'cards')}
            >
              <ListIcon className='size-4' aria-hidden='true' />
              Cards
            </button>
            <button
              type='button'
              aria-pressed={view === 'map'}
              onClick={() => setView('map')}
              className={viewOption(view === 'map')}
            >
              <MapIcon className='size-4' aria-hidden='true' />
              Map
            </button>
          </div>
        }
      >
        <SearchField
          value={query}
          onChange={setQuery}
          label='Find a town or a mayor'
          placeholder='Find a town or a mayor'
          className='w-full md:max-w-[560px]'
        />
      </PageHead>

      <div className='ba-container flex flex-col gap-6 pt-2 pb-14'>
        {q && (
          <p className='text-sm text-ba-muted' aria-live='polite'>
            {matches.length} of {towns.length} towns match “{query.trim()}”
          </p>
        )}

        {view === 'map' ? (
          <div className='flex flex-col gap-4'>
            <Suspense
              fallback={
                <div className='h-[420px] animate-pulse rounded-[18px] bg-ba-surface md:h-[560px]' />
              }
            >
              <TownsMap
                highlight={highlight}
                className='relative z-0 h-[420px] overflow-hidden rounded-[18px] border border-ba-line md:h-[560px]'
              />
            </Suspense>
            <p className='text-sm text-ba-muted'>
              Tap a town on the map, or pick one here:
            </p>
            <ul className='flex flex-wrap gap-2'>
              {matches.map(t => (
                <li key={t.slug}>
                  <Link
                    to={`/government/municipalities/${t.slug}`}
                    className={chipClass()}
                  >
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : matches.length === 0 ? (
          <div className='flex flex-col items-start gap-3 rounded-[18px] bg-ba-surface px-5 py-8 md:items-center md:text-center'>
            <p className='text-base font-bold text-ba-ink'>
              No town or mayor matches “{query.trim()}”
            </p>
            <button
              type='button'
              onClick={() => setQuery('')}
              className={buttonSecondary}
            >
              Show all {towns.length} towns
            </button>
          </div>
        ) : (
          <div className='grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6'>
            {matches.map((town, i) => (
              <TownCard key={town.slug} town={town} priority={i < 3} />
            ))}
            {mapCardHref && (
              <Link
                to={mapCardHref}
                className='group flex min-h-[240px] flex-col items-start justify-center gap-3 rounded-[18px] border border-ba-blue-line bg-ba-blue-weak p-6 transition-colors hover:bg-[#e2ecff]'
              >
                <span
                  className='flex size-[52px] items-center justify-center rounded-[14px] bg-ba-blue text-white'
                  aria-hidden='true'
                >
                  <MapIcon className='size-6' />
                </span>
                <span className='text-xl font-bold text-ba-ink'>
                  See the {towns.length} towns on a map
                </span>
                <span className='text-sm leading-5 text-ba-muted'>
                  Town outlines, town halls and tourist spots.
                </span>
                <span className='inline-flex items-center gap-1.5 text-[15px] font-semibold text-ba-blue group-hover:underline'>
                  Open the map
                  <ArrowRightIcon className='size-4' aria-hidden='true' />
                </span>
              </Link>
            )}
          </div>
        )}

        <div className='flex flex-col gap-1'>
          <SourceLine>
            Mayors and numbers: BetterAklan municipal directory. Population:{' '}
            {POPULATION_SOURCE}. Something out of date?{' '}
            <SuggestLink title='Update to the municipal directory'>
              Tell us
            </SuggestLink>
            .
          </SourceLine>
          {photosShown.length > 0 && <PhotoCredits photos={photosShown} />}
        </div>
      </div>
    </>
  );
}
