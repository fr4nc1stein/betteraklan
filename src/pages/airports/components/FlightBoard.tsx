import { FC, ReactNode, useState } from 'react';

import { ClockIcon, PlaneIcon, RefreshCwIcon } from 'lucide-react';

import { IconTile, buttonSecondary } from '@/components/site';

import { formatUpdatedAgo } from '@/lib/flightStatus';
import { cn } from '@/lib/utils';

import { NotListed } from '@/components/site';
import { NormalizedFlight } from '@/types/flights';

import {
  StatusTone,
  delayMinutes,
  describeStatus,
  formatClock,
} from './flightFormat';
import { FlightsState } from './useFlightsData';

type Direction = 'departure' | 'arrival';

const TONE: Record<StatusTone, string> = {
  blue: 'bg-ba-blue-weak text-ba-blue',
  green: 'bg-[#ecfdf3] text-[#067647]',
  amber: 'bg-[#fffaeb] text-[#b54708]',
  red: 'bg-ba-red-weak text-ba-red',
  grey: 'bg-ba-surface text-ba-muted',
};

const StatusPill: FC<{ flight: NormalizedFlight }> = ({ flight }) => {
  const { label, tone, icon: Icon } = describeStatus(flight);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-semibold whitespace-nowrap',
        TONE[tone]
      )}
    >
      <Icon className='size-3.5 shrink-0' aria-hidden='true' />
      {label}
    </span>
  );
};

const Time: FC<{ flight: NormalizedFlight; className?: string }> = ({
  flight,
  className,
}) => {
  const scheduled = formatClock(flight.scheduledLocal);
  const late = delayMinutes(flight) >= 5;
  return (
    <div className={className}>
      <p className='text-[16px] font-bold text-ba-ink tabular-nums'>
        {scheduled ?? '—'}
      </p>
      {late && (
        <p className='text-[12px] font-semibold whitespace-nowrap text-[#b54708] tabular-nums'>
          now {formatClock(flight.revisedLocal)}
        </p>
      )}
    </div>
  );
};

const place = (f: NormalizedFlight) =>
  f.otherAirport ? (
    `${f.otherAirport.name} (${f.otherAirport.iata})`
  ) : (
    <NotListed className='font-normal' />
  );

interface FlightBoardProps {
  /** "Kalibo (KLO)" */
  title: string;
  flights: NormalizedFlight[];
  state: FlightsState;
  updatedAt: string | null;
  onRefresh: () => void;
  refreshing?: boolean;
  /** Extra link in the board head, e.g. "Airport info" */
  action?: ReactNode;
}

/**
 * Figma: "Flight board" — departures or arrivals for one airport, with
 * plain status labels and when the schedule was last updated.
 */
export const FlightBoard: FC<FlightBoardProps> = ({
  title,
  flights,
  state,
  updatedAt,
  onRefresh,
  refreshing,
  action,
}) => {
  const [direction, setDirection] = useState<Direction>('departure');
  const rows = flights.filter(f => f.direction === direction);
  const departures = direction === 'departure';

  return (
    <div>
      <div className='overflow-hidden rounded-[18px] border border-ba-line bg-white'>
        {/* Board head */}
        <div className='flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5'>
          <div className='flex flex-wrap items-center gap-x-3.5 gap-y-3'>
            <h2 className='text-[18px] font-bold text-ba-ink'>{title}</h2>
            <div
              role='group'
              aria-label='Show departures or arrivals'
              className='flex gap-1 rounded-xl bg-ba-surface p-1'
            >
              {(['departure', 'arrival'] as Direction[]).map(d => {
                const active = d === direction;
                return (
                  <button
                    key={d}
                    type='button'
                    aria-pressed={active}
                    onClick={() => setDirection(d)}
                    className={cn(
                      'rounded-[9px] px-3.5 py-2 text-[14px] font-semibold whitespace-nowrap transition-colors',
                      active
                        ? 'bg-white text-ba-ink shadow-[0_1px_1.5px_rgba(10,23,51,0.08)]'
                        : 'text-ba-muted hover:text-ba-ink'
                    )}
                  >
                    {d === 'departure' ? 'Departures' : 'Arrivals'}
                  </button>
                );
              })}
            </div>
          </div>
          <div className='flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-ba-muted'>
            {state === 'ready' && updatedAt && (
              <span className='inline-flex items-center gap-1.5'>
                <ClockIcon className='size-[15px]' aria-hidden='true' />
                Updated {formatUpdatedAgo(updatedAt)}
              </span>
            )}
            {state === 'ready' && (
              <button
                type='button'
                onClick={onRefresh}
                disabled={refreshing}
                className='inline-flex items-center gap-1.5 font-semibold text-ba-blue hover:underline disabled:opacity-60'
              >
                <RefreshCwIcon
                  className={cn('size-[15px]', refreshing && 'animate-spin')}
                  aria-hidden='true'
                />
                Refresh
              </button>
            )}
            {action}
          </div>
        </div>

        {/* Body */}
        {state === 'loading' ? (
          <div className='flex flex-col' aria-busy='true'>
            <span className='sr-only'>Loading flights…</span>
            {[0, 1, 2].map(i => (
              <div
                key={i}
                className='flex items-center gap-6 border-t border-ba-line px-5 py-4'
              >
                <span className='h-4 w-14 animate-pulse rounded bg-ba-surface' />
                <span className='h-4 w-20 animate-pulse rounded bg-ba-surface' />
                <span className='h-4 flex-1 animate-pulse rounded bg-ba-surface' />
              </div>
            ))}
          </div>
        ) : state === 'error' ? (
          <div className='flex flex-col items-center gap-3 border-t border-ba-line px-6 py-12 text-center'>
            <IconTile icon={PlaneIcon} />
            <p className='text-[16px] font-bold text-ba-ink'>
              Flight times aren’t available right now
            </p>
            <p className='max-w-md text-[14px] leading-[21px] text-ba-muted'>
              We couldn’t load the schedule. Check your airline’s app or website
              for the latest times, or try again in a few minutes.
            </p>
            <button
              type='button'
              onClick={onRefresh}
              disabled={refreshing}
              className={cn(buttonSecondary, 'mt-1')}
            >
              <RefreshCwIcon
                className={cn('size-4', refreshing && 'animate-spin')}
                aria-hidden='true'
              />
              Try again
            </button>
          </div>
        ) : rows.length === 0 ? (
          <div className='border-t border-ba-line px-6 py-10 text-center text-[14px] text-ba-muted'>
            No {departures ? 'departures' : 'arrivals'} listed for the next few
            hours.
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <table className='hidden w-full table-fixed text-left md:table'>
              <colgroup>
                <col className='w-[140px]' />
                <col className='w-[140px]' />
                <col />
                <col className='w-[26%]' />
                <col className='w-[170px]' />
              </colgroup>
              <thead className='bg-ba-surface text-[12px] font-bold tracking-[0.48px] text-ba-faint uppercase'>
                <tr>
                  <th scope='col' className='py-2.5 pl-5 font-bold'>
                    Time
                  </th>
                  <th scope='col' className='py-2.5 font-bold'>
                    Flight
                  </th>
                  <th scope='col' className='py-2.5 font-bold'>
                    {departures ? 'To' : 'From'}
                  </th>
                  <th scope='col' className='py-2.5 font-bold'>
                    Airline
                  </th>
                  <th scope='col' className='py-2.5 pr-5 font-bold'>
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map(f => (
                  <tr
                    key={`${f.flightNumber}-${f.scheduledLocal}`}
                    className='border-t border-ba-line'
                  >
                    <td className='py-3.5 pl-5 align-middle'>
                      <Time flight={f} />
                    </td>
                    <td className='py-3.5 text-[15px] font-medium text-ba-ink'>
                      {f.flightNumber}
                    </td>
                    <td className='py-3.5 pr-4 text-[15px] font-semibold text-ba-ink'>
                      {place(f)}
                    </td>
                    <td className='py-3.5 pr-4 text-[15px] text-ba-muted'>
                      {f.airline || <NotListed />}
                    </td>
                    <td className='py-3.5 pr-5'>
                      <StatusPill flight={f} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Phone list */}
            <ul className='md:hidden'>
              {rows.map(f => (
                <li
                  key={`${f.flightNumber}-${f.scheduledLocal}`}
                  className='flex items-start gap-3.5 border-t border-ba-line px-4 py-3.5'
                >
                  <Time flight={f} className='w-[60px] shrink-0' />
                  <div className='min-w-0 flex-1'>
                    <p className='text-[15px] font-semibold text-ba-ink'>
                      <span className='sr-only'>
                        {departures ? 'To ' : 'From '}
                      </span>
                      {place(f)}
                    </p>
                    <p className='text-[13px] text-ba-muted'>
                      {f.flightNumber}
                      {f.airline && ` · ${f.airline}`}
                    </p>
                  </div>
                  <StatusPill flight={f} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <p className='mt-3 text-[13px] leading-5 text-ba-faint'>
        Flight data via{' '}
        <a
          href='https://aerodatabox.com/'
          target='_blank'
          rel='noreferrer'
          className='font-medium text-ba-muted hover:text-ba-blue hover:underline'
        >
          AeroDataBox
        </a>
        , refreshed every few hours. Times are local (GMT+8) and can change, so
        confirm with your airline before you travel.
      </p>
    </div>
  );
};
