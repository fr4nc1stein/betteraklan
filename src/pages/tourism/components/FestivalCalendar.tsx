import { FC, useMemo, useState } from 'react';

import { Link } from 'react-router-dom';

import { ArrowRightIcon, CalendarIcon, CalendarPlusIcon } from 'lucide-react';

import {
  ArrowLink,
  NotListed,
  SectionHeader,
  buttonSecondary,
} from '@/components/site';

import { monthRange } from '@/lib/tourism/festivalDateText';
import { cn } from '@/lib/utils';

import { photos } from '@/data/photos';
import {
  CalendarEntry,
  MONTHS,
  festivalCalendar,
  monthShort,
  townBySlug,
  undatedFestivalCount,
} from '@/data/tourism/towns';

import { downloadFestivalCalendar } from './calendarFile';
import { PlacePhoto } from './kinds';
import { exploreHref } from './tourismNav';

const townNames = (entry: CalendarEntry) =>
  entry.towns.map(slug => townBySlug(slug)?.name ?? slug).join(', ');

const entryHref = (entry: CalendarEntry) =>
  `/tourism/${entry.towns[0]}#festivals`;

/** That month's festivals on the Explore map (the next one, if it has passed). */
const monthOnMap = (month: number) =>
  exploreHref({ layer: 'event', ...monthRange(month) });

const byMonth = MONTHS.map((_, i) =>
  festivalCalendar.filter(e => e.month === i + 1)
);

const featured = festivalCalendar.find(e => e.featured);

/** Figma: "Festival calendar" (desktop) and "Festivals" by month (phone). */
export const FestivalCalendar: FC = () => {
  const [month, setMonth] = useState(() => new Date().getMonth() + 1);
  const monthEntries = byMonth[month - 1];
  const datedCount = useMemo(
    () => festivalCalendar.filter(e => e.rule).length,
    []
  );

  return (
    <section
      id='festivals'
      aria-labelledby='festivals-title'
      className='scroll-mt-20 bg-ba-warm py-10 md:py-20'
    >
      <div className='ba-container flex flex-col gap-5 md:gap-8'>
        <SectionHeader
          id='festivals-title'
          eyebrow='Festivals'
          title={
            <>
              <span className='md:hidden'>Festivals by month</span>
              <span className='hidden md:inline'>
                Festivals through the year
              </span>
            </>
          }
          description={
            <span className='hidden md:inline'>
              Dates as given on each town’s tourism page. Times and programmes
              change, so check with the town before you travel.
            </span>
          }
          action={
            <button
              type='button'
              onClick={() => downloadFestivalCalendar(festivalCalendar)}
              className={cn(buttonSecondary, 'hidden md:inline-flex')}
              title={`Download ${datedCount} dated festivals as a calendar file (.ics)`}
            >
              <CalendarIcon className='size-[18px]' aria-hidden='true' />
              Add to my calendar
            </button>
          }
        />

        {/* Phone: month picker + list */}
        <div className='flex flex-col gap-3 md:hidden'>
          <div
            role='tablist'
            aria-label='Month'
            className='-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
          >
            {MONTHS.map((name, i) => {
              const active = month === i + 1;
              return (
                <button
                  key={name}
                  type='button'
                  role='tab'
                  aria-selected={active}
                  aria-label={`${name}, ${byMonth[i].length} festivals`}
                  onClick={() => setMonth(i + 1)}
                  className={cn(
                    'shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors',
                    active
                      ? 'border-ba-rust bg-ba-rust text-white'
                      : 'border-[#f9dbc3] bg-white text-ba-ink',
                    !active && byMonth[i].length === 0 && 'text-ba-faint'
                  )}
                >
                  {monthShort(i + 1)}
                </button>
              );
            })}
          </div>
          <ul className='flex flex-col gap-3' aria-live='polite'>
            {monthEntries.length === 0 && (
              <li className='rounded-[14px] border border-ba-line bg-white p-4 text-sm'>
                <NotListed
                  label={`No festivals listed for ${MONTHS[month - 1]} yet`}
                  issueTitle={`Tourism: add festivals in ${MONTHS[month - 1]}`}
                  className='text-ba-muted'
                />
              </li>
            )}
            {monthEntries.map(entry => {
              const town = townBySlug(entry.towns[0]);
              return (
                <li key={entry.id}>
                  <Link
                    to={entryHref(entry)}
                    className='flex items-center gap-3 rounded-[14px] border border-[#f9dbc3] bg-white p-3'
                  >
                    <PlacePhoto
                      photo={entry.photo ? photos[entry.photo] : town?.photo}
                      kind='festival'
                      compact
                      className='size-14 shrink-0 rounded-[10px]'
                    />
                    <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
                      <span className='text-[15px] leading-5 font-bold text-ba-ink'>
                        {entry.longTitle ?? entry.title}
                      </span>
                      <span className='text-[13px] text-ba-muted'>
                        {townNames(entry)}
                        {entry.whenLong && ` · ${entry.whenLong}`}
                      </span>
                    </span>
                    {entry.featured && (
                      <span className='shrink-0 rounded-full bg-[#fef6ee] px-2 py-0.5 text-xs font-bold text-ba-rust'>
                        Biggest
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
          {monthEntries.length > 0 && (
            <ArrowLink to={monthOnMap(month)} className='text-sm'>
              See {MONTHS[month - 1]} festivals on the map
            </ArrowLink>
          )}
        </div>

        {/* Desktop: featured festival + 12 months */}
        <div className='hidden gap-6 md:flex md:flex-col lg:flex-row lg:items-start'>
          {featured && (
            <article className='flex shrink-0 flex-col overflow-hidden rounded-[20px] border border-[#f9dbc3] bg-white md:flex-row lg:w-[384px] lg:flex-col'>
              <PlacePhoto
                photo={featured.photo ? photos[featured.photo] : undefined}
                kind='festival'
                className='h-[230px] w-full shrink-0 md:h-auto md:w-[45%] lg:h-[230px] lg:w-full'
              />
              <div className='flex flex-col gap-2.5 p-[22px]'>
                <p className='text-[13px] font-bold tracking-[1.04px] text-ba-rust uppercase'>
                  Biggest of the year
                </p>
                <h3 className='text-[22px] leading-7 font-extrabold text-ba-ink'>
                  {featured.longTitle}
                </h3>
                <p className='flex items-center gap-1.5 text-sm font-semibold text-ba-rust'>
                  <CalendarIcon className='size-4' aria-hidden='true' />
                  {MONTHS[featured.month - 1]} · {featured.whenLong}
                </p>
                <p className='text-[15px] leading-[22px] text-ba-muted'>
                  Street dancing, the Higante contest and the Aklan Festivals
                  Parade fill Kalibo for weeks. Book a room early.
                </p>
                <ArrowLink to={entryHref(featured)} className='text-sm'>
                  Plan for the Ati-Atihan
                </ArrowLink>
              </div>
            </article>
          )}

          <ol className='grid flex-1 grid-cols-3 gap-3 xl:grid-cols-4'>
            {MONTHS.map((name, i) => {
              const entries = byMonth[i];
              const empty = entries.length === 0;
              return (
                <li
                  key={name}
                  className={cn(
                    'flex min-h-[196px] flex-col gap-2.5 rounded-[14px] border bg-white p-4',
                    empty ? 'border-ba-line' : 'border-[#f9dbc3]'
                  )}
                >
                  <div className='flex items-center justify-between'>
                    <h3
                      className={cn(
                        'text-[15px] font-bold',
                        empty ? 'text-ba-faint' : 'text-ba-ink'
                      )}
                    >
                      {empty ? (
                        name
                      ) : (
                        <Link
                          to={monthOnMap(i + 1)}
                          className='hover:text-ba-blue hover:underline'
                          aria-label={`${name} festivals on the map`}
                        >
                          {name}
                        </Link>
                      )}
                    </h3>
                    {!empty && (
                      <span
                        className='rounded-full bg-[#fef6ee] px-2 py-0.5 text-xs font-bold text-ba-rust'
                        aria-label={`${entries.length} festivals`}
                      >
                        {entries.length}
                      </span>
                    )}
                  </div>
                  {empty ? (
                    <p className='text-[13px] leading-[18px]'>
                      <NotListed
                        label='No festivals listed yet'
                        issueTitle={`Tourism: add festivals in ${name}`}
                      />
                    </p>
                  ) : (
                    <ul className='flex flex-col gap-2.5'>
                      {entries.map(entry => (
                        <li key={entry.id}>
                          <Link
                            to={entryHref(entry)}
                            className='group flex flex-col gap-px'
                          >
                            <span className='text-[13px] leading-[17px] font-semibold text-ba-ink group-hover:text-ba-blue'>
                              {entry.title}
                            </span>
                            <span className='text-xs leading-4 text-ba-muted'>
                              {townNames(entry)}
                              {entry.when && ` · ${entry.when}`}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        <p className='text-[13px] leading-5 text-ba-muted'>
          {undatedFestivalCount} more festivals have no published date yet, so
          they are listed only on their town’s page. Know a date?{' '}
          <Link
            to='/contribute'
            className='inline-flex items-center gap-1 font-semibold text-ba-blue hover:underline'
          >
            Add it
            <ArrowRightIcon className='size-3.5' aria-hidden='true' />
          </Link>
          <button
            type='button'
            onClick={() => downloadFestivalCalendar(festivalCalendar)}
            className='mt-3 flex items-center gap-1.5 font-semibold text-ba-blue md:hidden'
          >
            <CalendarPlusIcon className='size-4' aria-hidden='true' />
            Add these dates to my calendar
          </button>
        </p>
      </div>
    </section>
  );
};
