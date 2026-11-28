import { ReactNode, useEffect, useState } from 'react';

import { Link, useParams } from 'react-router-dom';

import { ArrowLeftIcon } from 'lucide-react';

import {
  ArrowLink,
  PageHead,
  PhotoCard,
  PhotoCredits,
  buttonSecondary,
} from '@/components/site';

import { fetchWeatherForCity } from '@/lib/weather';

import airportsData from '@/data/airports.json';
import { sentenceCase } from '@/hooks/useWeatherNow';
import { WeatherData } from '@/types';
import { AirportInfo } from '@/types/flights';

import { AirportLocationMap } from './components/AirportLocationMap';
import { FlightBoard } from './components/FlightBoard';
import { RouteCard } from './components/RouteCard';
import { airportGuides } from './components/airportGuide';
import { useFlightsData } from './components/useFlightsData';

const airports = airportsData as AirportInfo[];

const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className='flex items-baseline justify-between gap-4 border-t border-ba-line py-3 first:border-t-0 first:pt-0'>
    <dt className='text-[14px] text-ba-muted'>{label}</dt>
    <dd className='text-right text-[15px] font-semibold text-ba-ink'>
      {children}
    </dd>
  </div>
);

export default function AirportDetail() {
  const { airport: slug } = useParams();
  const airport = airports.find(a => a.slug === slug);
  const guide = airport ? airportGuides[airport.slug] : undefined;
  const flights = useFlightsData();
  const [weather, setWeather] = useState<WeatherData | null>(null);

  useEffect(() => {
    if (!airport) return;
    let cancelled = false;
    fetchWeatherForCity(airport.weatherCity)
      .then(w => {
        if (!cancelled) setWeather(w);
      })
      .catch(() => {
        // Weather is a nice-to-have; the row stays hidden without it.
      });
    return () => {
      cancelled = true;
    };
  }, [airport]);

  if (!airport) {
    return (
      <>
        <PageHead
          breadcrumbs={[
            { label: 'Tourism', href: '/tourism' },
            { label: 'Getting here', href: '/tourism/getting-here' },
            { label: 'Not found' },
          ]}
          title='Airport not found'
          description='We only list the two airports that serve Aklan: Kalibo and Caticlan.'
        />
        <div className='ba-container pb-16'>
          <ArrowLink to='/tourism/getting-here'>See both airports</ArrowLink>
        </div>
      </>
    );
  }

  const short = guide?.short ?? airport.municipality;

  return (
    <>
      <PageHead
        breadcrumbs={[
          { label: 'Tourism', href: '/tourism' },
          { label: 'Getting here', href: '/tourism/getting-here' },
          { label: airport.name },
        ]}
        title={airport.name}
        description={
          guide
            ? `${guide.place}, Aklan · ${guide.blurb}.`
            : `${airport.municipality}, Aklan.`
        }
        actions={
          <Link to='/tourism/getting-here' className={buttonSecondary}>
            <ArrowLeftIcon className='size-4' aria-hidden='true' />
            Both airports
          </Link>
        }
      />

      {/* Photo + facts */}
      <section className='ba-container grid grid-cols-1 gap-5 pb-6 lg:grid-cols-[minmax(0,1fr)_400px]'>
        {guide ? (
          <PhotoCard
            photo={guide.photo}
            priority
            className='h-[220px] sm:h-[300px] lg:h-full lg:min-h-[340px]'
          />
        ) : (
          <div className='hidden lg:block' />
        )}
        <aside
          aria-label='Airport facts'
          className='flex flex-col gap-5 rounded-[18px] border border-ba-line bg-white p-5 sm:p-6'
        >
          <div className='flex items-center gap-4'>
            <span className='flex size-[72px] shrink-0 items-center justify-center rounded-[14px] bg-ba-blue text-[20px] font-extrabold text-white'>
              {airport.iata}
            </span>
            <div className='min-w-0'>
              <p className='text-[18px] font-bold text-ba-ink'>
                {airport.shortName ?? `${short} Airport`}
              </p>
              <p className='text-[14px] text-ba-muted'>
                IATA {airport.iata} · ICAO {airport.icao}
              </p>
            </div>
          </div>
          <dl>
            <Fact label='Town'>
              <Link
                to={`/tourism/${airport.municipalitySlug}`}
                className='text-ba-blue hover:underline'
              >
                {airport.municipality}, Aklan
              </Link>
            </Fact>
            <Fact label='Elevation'>
              {airport.elevationFeet} ft ({airport.elevationMeters} m)
            </Fact>
            <Fact label='Time zone'>GMT+8 · Philippine time</Fact>
            {weather && (
              <Fact label='Weather now'>
                {Math.round(weather.temperature)}°C ·{' '}
                {sentenceCase(weather.condition)}
              </Fact>
            )}
          </dl>
          <div className='mt-auto flex flex-col gap-2.5 border-t border-ba-line pt-4'>
            <ArrowLink to={`/tourism/${airport.municipalitySlug}`}>
              {airport.municipality} town guide
            </ArrowLink>
            <ArrowLink to='/tourism/accommodations/boracay'>
              Where to stay on Boracay
            </ArrowLink>
          </div>
        </aside>
      </section>

      {/* Flight board */}
      <section aria-label='Flight board' className='ba-container pb-6'>
        <FlightBoard
          title={`${short} (${airport.iata})`}
          flights={flights.flightsFor(airport.slug)}
          state={flights.state}
          updatedAt={flights.updatedAt}
          onRefresh={flights.refresh}
          refreshing={flights.refreshing}
        />
      </section>

      {/* From the airport + location */}
      <section
        aria-labelledby='to-boracay'
        className='ba-container flex flex-col gap-4 pt-6 pb-10'
      >
        <h2
          id='to-boracay'
          className='text-[22px] font-extrabold tracking-[-0.26px] text-ba-ink md:text-[26px]'
        >
          From the airport to Boracay
        </h2>
        <div className='grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-5'>
          {guide && (
            <RouteCard
              title={`From ${short} (${airport.iata})`}
              steps={guide.toBoracay}
            />
          )}
          <div className='overflow-hidden rounded-[18px] border border-ba-line'>
            <AirportLocationMap
              latitude={airport.latitude}
              longitude={airport.longitude}
              name={airport.name}
              className='h-[260px] w-full md:h-full md:min-h-[260px]'
            />
          </div>
        </div>
      </section>

      {guide && (
        <div className='ba-container pb-16'>
          <PhotoCredits photos={[guide.photo]} />
        </div>
      )}
    </>
  );
}
