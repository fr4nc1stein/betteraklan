import { FC } from 'react';

import { useSearchParams } from 'react-router-dom';

import { ClockIcon, PlaneIcon } from 'lucide-react';

import { ArrowLink, PageHead } from '@/components/site';

import { cn } from '@/lib/utils';

import airportsData from '@/data/airports.json';
import { AirportInfo } from '@/types/flights';

import { FlightBoard } from './components/FlightBoard';
import { RouteCard } from './components/RouteCard';
import {
  AIRPORT_ORDER,
  DEFAULT_AIRPORT,
  airportGuides,
} from './components/airportGuide';
import { FlightsState, useFlightsData } from './components/useFlightsData';

const airports = AIRPORT_ORDER.map(slug =>
  (airportsData as AirportInfo[]).find(a => a.slug === slug)
).filter((a): a is AirportInfo => !!a);

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Figma: "Airport / KLO" — pick which airport the flight board shows. */
const AirportCard: FC<{
  airport: AirportInfo;
  selected: boolean;
  onSelect: () => void;
  state: FlightsState;
  departures: number;
  arrivals: number;
}> = ({ airport, selected, onSelect, state, departures, arrivals }) => {
  const guide = airportGuides[airport.slug];
  return (
    <button
      type='button'
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        'flex w-full items-center gap-4 rounded-[18px] border p-4 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ba-blue focus-visible:ring-offset-2 focus-visible:outline-none sm:p-5',
        selected
          ? 'border-ba-blue bg-ba-blue-weak shadow-[inset_0_0_0_1px_var(--color-ba-blue)]'
          : 'border-ba-line bg-white hover:border-ba-blue-line'
      )}
    >
      <span
        className={cn(
          'flex size-14 shrink-0 items-center justify-center rounded-[14px] text-[17px] font-extrabold sm:size-[72px] sm:text-[20px]',
          selected ? 'bg-ba-blue text-white' : 'bg-ba-surface text-ba-ink'
        )}
      >
        {airport.iata}
      </span>
      <span className='flex min-w-0 flex-1 flex-col gap-[3px]'>
        <span className='text-[17px] font-bold text-ba-ink sm:text-[18px]'>
          {airport.name}
        </span>
        {guide && (
          <span className='text-[14px] leading-5 text-ba-muted'>
            {guide.place} · {guide.blurb}
          </span>
        )}
        <span
          className={cn(
            'flex items-center gap-1.5 pt-1 text-[13px] font-semibold',
            state === 'ready' ? 'text-ba-blue' : 'text-ba-faint'
          )}
        >
          {state === 'ready' ? (
            <PlaneIcon className='size-[15px]' aria-hidden='true' />
          ) : (
            <ClockIcon className='size-[15px]' aria-hidden='true' />
          )}
          {state === 'loading'
            ? 'Checking today’s flights…'
            : state === 'error'
              ? 'Flight times unavailable right now'
              : departures + arrivals === 0
                ? 'No flights listed for the next few hours'
                : `${plural(departures, 'departure')} · ${plural(arrivals, 'arrival')} listed`}
        </span>
      </span>
    </button>
  );
};

export default function AirportsIndex() {
  const [params, setParams] = useSearchParams();
  const flights = useFlightsData();

  const requested = params.get('airport');
  const selected =
    airports.find(a => a.slug === requested) ??
    airports.find(a => a.slug === DEFAULT_AIRPORT) ??
    airports[0];
  const selectedGuide = airportGuides[selected.slug];

  return (
    <>
      <PageHead
        breadcrumbs={[
          { label: 'Tourism', href: '/tourism' },
          { label: 'Getting here' },
        ]}
        title='Flights to and from Aklan'
        description='Two airports serve Aklan and Boracay. Times are scheduled times, so check with your airline before you travel.'
      />

      <section
        aria-label='Airports'
        className='ba-container grid grid-cols-1 gap-3 pb-6 md:grid-cols-2 md:gap-5'
      >
        {airports.map(airport => {
          const list = flights.flightsFor(airport.slug);
          return (
            <AirportCard
              key={airport.slug}
              airport={airport}
              selected={airport.slug === selected.slug}
              onSelect={() =>
                setParams({ airport: airport.slug }, { replace: true })
              }
              state={flights.state}
              departures={list.filter(f => f.direction === 'departure').length}
              arrivals={list.filter(f => f.direction === 'arrival').length}
            />
          );
        })}
      </section>

      <section aria-label='Flight board' className='ba-container pb-6'>
        <FlightBoard
          title={`${selectedGuide?.short ?? selected.municipality} (${selected.iata})`}
          flights={flights.flightsFor(selected.slug)}
          state={flights.state}
          updatedAt={flights.updatedAt}
          onRefresh={flights.refresh}
          refreshing={flights.refreshing}
          action={
            <ArrowLink
              to={`/tourism/getting-here/${selected.slug}`}
              className='text-[13px]'
            >
              Airport info
            </ArrowLink>
          }
        />
      </section>

      <section
        aria-labelledby='from-airport'
        className='ba-container flex flex-col gap-4 pt-6 pb-16'
      >
        <h2
          id='from-airport'
          className='text-[22px] font-extrabold tracking-[-0.26px] text-ba-ink md:text-[26px]'
        >
          From the airport to Boracay
        </h2>
        <div className='grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-5'>
          {airports.map(airport => {
            const guide = airportGuides[airport.slug];
            if (!guide) return null;
            return (
              <RouteCard
                key={airport.slug}
                title={`From ${guide.short} (${airport.iata})`}
                steps={guide.toBoracay}
              />
            );
          })}
        </div>
      </section>
    </>
  );
}
