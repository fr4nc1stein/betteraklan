import { FC, ReactNode, useEffect, useState } from 'react';

import { Link } from 'react-router-dom';

import {
  CloudIcon,
  CloudLightningIcon,
  CloudRainIcon,
  CloudSunIcon,
  CoinsIcon,
  LucideIcon,
  PhoneIcon,
  PlaneIcon,
  SunIcon,
} from 'lucide-react';

import { Skeleton } from '@/components/site';

import { cn } from '@/lib/utils';
import { fetchFlightsData } from '@/lib/flights';
import { fetchForexData } from '@/lib/forex';

import { emergencyHotlinesUrl } from '@/data/navigation';
import { sentenceCase, useWeatherNow } from '@/hooks/useWeatherNow';

/* -------------------------------------------------------------------------- */
/* Data hooks (all degrade to null when the API is unavailable)               */
/* -------------------------------------------------------------------------- */

interface FlightsToday {
  total: number;
  /** "KLO 3 · MPH 1" */
  byAirport: string;
}

/** Today's date in Manila as YYYY-MM-DD (AeroDataBox local times share it). */
const manilaToday = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(
    new Date()
  );

/** undefined while loading, null when there's nothing to show */
function useFlightsToday(): FlightsToday | null | undefined {
  const [flights, setFlights] = useState<FlightsToday | null | undefined>(
    undefined
  );

  useEffect(() => {
    let cancelled = false;
    fetchFlightsData()
      .then(data => {
        const today = manilaToday();
        const counts = data.airports.map(a => ({
          iata: a.iata,
          n: a.flights.filter(
            f =>
              f.direction === 'departure' &&
              f.scheduledLocal?.slice(0, 10) === today
          ).length,
        }));
        const total = counts.reduce((sum, c) => sum + c.n, 0);
        if (cancelled) return;
        setFlights(
          total > 0
            ? {
                total,
                byAirport: counts.map(c => `${c.iata} ${c.n}`).join(' · '),
              }
            : null
        );
      })
      .catch(() => {
        if (!cancelled) setFlights(null); // calm fallback below
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return flights;
}

/** undefined while loading, null when unavailable */
function useUsdRate(): number | null | undefined {
  const [rate, setRate] = useState<number | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    fetchForexData(['USD'])
      .then(rates => {
        const usd = rates.find(r => r.code === 'USD')?.rate;
        if (!cancelled) setRate(usd && usd > 0 ? usd : null);
      })
      .catch(() => {
        if (!cancelled) setRate(null); // calm fallback below
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return rate;
}

const weatherIcon = (condition?: string): LucideIcon => {
  const c = condition?.toLowerCase() ?? '';
  if (/thunder|storm/.test(c)) return CloudLightningIcon;
  if (/rain|drizzle|shower/.test(c)) return CloudRainIcon;
  if (/clear|sun/.test(c)) return SunIcon;
  if (/cloud|overcast|mist|fog|haze/.test(c)) return CloudIcon;
  return CloudSunIcon;
};

/* -------------------------------------------------------------------------- */
/* Card                                                                       */
/* -------------------------------------------------------------------------- */

interface TodayCardProps {
  to: string;
  icon: LucideIcon;
  tone?: 'blue' | 'red';
  label: string;
  value: ReactNode;
  sub: ReactNode;
  /** Phone variant (2×2 grid): shorter value + sub, no label */
  phoneValue: ReactNode;
  phoneSub: ReactNode;
  /** Data still loading: show skeleton lines instead of value and sub */
  loading?: boolean;
}

const TodayCard: FC<TodayCardProps> = ({
  to,
  icon: Icon,
  tone = 'blue',
  label,
  value,
  sub,
  phoneValue,
  phoneSub,
  loading,
}) => {
  const cls =
    'group flex min-w-0 items-center gap-2.5 rounded-[14px] border border-ba-line bg-white p-3 transition-colors hover:border-ba-blue-line hover:bg-ba-blue-weak/40 focus-visible:ring-2 focus-visible:ring-ba-blue focus-visible:outline-none md:gap-3.5 md:rounded-2xl md:px-[18px] md:py-4';
  const body = (
    <>
      <span
        className={cn(
          'flex size-[34px] shrink-0 items-center justify-center rounded-[10px] md:size-11 md:rounded-xl',
          tone === 'red'
            ? 'bg-ba-red-weak text-ba-red'
            : 'bg-ba-blue-weak text-ba-blue'
        )}
        aria-hidden='true'
      >
        <Icon className='size-[17px] md:size-[22px]' />
      </span>
      <span className='flex min-w-0 flex-1 flex-col leading-tight md:gap-px'>
        <span className='hidden text-[12px] font-semibold text-ba-muted md:block'>
          {label}
        </span>
        {loading ? (
          <>
            <Skeleton className='my-[3px] h-4 w-4/5 md:h-[18px]' />
            <Skeleton className='mt-0.5 h-3 w-3/5' />
          </>
        ) : (
          <>
            <span className='truncate text-[15px] font-bold text-ba-ink md:text-[17px]'>
              <span className='md:hidden'>{phoneValue}</span>
              <span className='hidden md:inline'>{value}</span>
            </span>
            <span className='truncate text-[12px] text-ba-muted md:text-ba-faint'>
              <span className='md:hidden'>{phoneSub}</span>
              <span className='hidden md:inline'>{sub}</span>
            </span>
          </>
        )}
      </span>
    </>
  );

  return /^https?:\/\//.test(to) ? (
    <a href={to} target='_blank' rel='noreferrer' className={cls}>
      {body}
    </a>
  ) : (
    <Link to={to} className={cls}>
      {body}
    </Link>
  );
};

/**
 * Figma: "Today in Aklan" (71:4683 desktop, 73:4905 phone). Live weather,
 * flights and the peso rate, plus the emergency number. Each card falls back
 * to a calm label when its API is down — never a 0.
 */
const TodayStrip: FC = () => {
  const weather = useWeatherNow();
  const flights = useFlightsToday();
  const usd = useUsdRate();

  const city = weather?.location?.split(',')[0] || 'Kalibo';
  const temp = weather ? `${Math.round(weather.temperature)}°C` : null;

  return (
    <section aria-label='Today in Aklan' className='bg-ba-surface md:bg-white'>
      <div className='ba-container grid grid-cols-2 gap-2.5 py-4 md:grid-cols-2 md:gap-4 md:pt-0 md:pb-2 lg:grid-cols-4'>
        <TodayCard
          to='/data/weather'
          loading={weather === undefined}
          icon={weatherIcon(weather?.condition)}
          label='Weather now'
          value={
            temp
              ? `${temp} · ${sentenceCase(weather?.condition ?? '')}`
              : 'See the forecast'
          }
          sub={`${city} · 5-day forecast`}
          phoneValue={temp ?? 'Weather'}
          phoneSub={temp ? `${city} now` : `${city} forecast`}
        />
        <TodayCard
          to='/tourism/getting-here'
          loading={flights === undefined}
          icon={PlaneIcon}
          label='Flights today'
          value={
            flights
              ? `${flights.total} departure${flights.total === 1 ? '' : 's'}`
              : 'Flight schedule'
          }
          sub={
            flights
              ? `${flights.byAirport} · Schedule`
              : 'Kalibo and Caticlan airports'
          }
          phoneValue={
            flights
              ? `${flights.total} flight${flights.total === 1 ? '' : 's'}`
              : 'Flights'
          }
          phoneSub={flights ? 'Departing today' : 'KLO and MPH'}
        />
        <TodayCard
          to='/data/forex'
          loading={usd === undefined}
          icon={CoinsIcon}
          label='Exchange rate'
          value={usd ? `US$1 = ₱${usd.toFixed(2)}` : 'Peso exchange rates'}
          sub='BSP reference rate'
          phoneValue={usd ? `₱${usd.toFixed(2)}` : 'Peso rates'}
          phoneSub={usd ? 'per US$1' : 'BSP reference'}
        />
        <TodayCard
          to={emergencyHotlinesUrl}
          icon={PhoneIcon}
          tone='red'
          label='Emergency'
          value='Call 911'
          sub='All Aklan hotlines'
          phoneValue='Call 911'
          phoneSub='All hotlines'
        />
      </div>
    </section>
  );
};

export default TodayStrip;
