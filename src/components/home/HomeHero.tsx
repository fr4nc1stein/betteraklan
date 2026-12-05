import { FC, FormEvent, useState, useSyncExternalStore } from 'react';

import { Link, useNavigate } from 'react-router-dom';

import { SearchIcon } from 'lucide-react';

import { PhotoCard, chipClass } from '@/components/site';

import { cn } from '@/lib/utils';

import { photos } from '@/data/photos';

import { popularHref, popularSearches, towns } from './homeData';

/** Phone: 230×150 swipe card; md+: mosaic tile */
const stripCard =
  'h-[150px] w-[230px] shrink-0 snap-start rounded-2xl md:w-auto md:rounded-[20px]';

/** md breakpoint (768px): the long placeholder only fits from here up. */
const mdQuery = '(min-width: 48rem)';
const subscribeMd = (onChange: () => void) => {
  const mql = window.matchMedia(mdQuery);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
};
const useIsMd = () =>
  useSyncExternalStore(
    subscribeMd,
    () => window.matchMedia(mdQuery).matches,
    () => true
  );

/**
 * Figma: Hero (71:4607 desktop, 73:4862 phone). Search-first intro with a
 * photo mosaic; on phones the photos become a swipeable strip.
 */
const HomeHero: FC = () => {
  const navigate = useNavigate();
  const isMd = useIsMd();
  const [query, setQuery] = useState('');

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  return (
    <section
      aria-labelledby='home-title'
      className='bg-gradient-to-b from-ba-blue-weak to-white'
    >
      <div className='ba-container flex flex-col gap-4 py-6 md:gap-10 md:pt-14 md:pb-16 lg:flex-row lg:items-center lg:gap-14'>
        {/* Intro */}
        <div className='flex min-w-0 flex-1 flex-col items-start gap-4 md:gap-[22px]'>
          <p className='hidden items-center gap-2 rounded-full border border-ba-blue-line bg-white py-1.5 pr-3.5 pl-2.5 text-[13px] leading-tight font-semibold text-ba-blue md:inline-flex'>
            <span
              className='size-2 rounded-full bg-ba-green'
              aria-hidden='true'
            />
            For everyone in Aklan’s {towns.length} towns
          </p>

          <h1
            id='home-title'
            className='text-[34px] leading-[38px] font-extrabold tracking-[-0.51px] text-ba-ink md:text-[56px] md:leading-[62px] md:tracking-[-1.12px]'
          >
            Aklan’s services, explained simply.
          </h1>

          <p className='text-[15px] leading-[22px] text-ba-muted md:text-[19px] md:leading-[29px]'>
            <span className='md:hidden'>
              Permits, records and assistance across all {towns.length} towns.
              Free and volunteer-run.
            </span>
            <span className='hidden md:inline'>
              Step-by-step guides to permits, records and assistance, plus your
              town, tourism and how the Province spends its budget. Free and
              volunteer-run.
            </span>
          </p>

          <form
            role='search'
            onSubmit={onSubmit}
            className='flex w-full items-center gap-2.5 rounded-xl border border-ba-line bg-white p-3.5 shadow-[0_8px_10px_rgba(10,23,51,0.08)] focus-within:border-ba-blue-line focus-within:ring-2 focus-within:ring-ba-blue/20 md:gap-3 md:rounded-[14px] md:py-2 md:pr-2 md:pl-5 md:shadow-ba-search'
          >
            <SearchIcon
              className='size-5 shrink-0 text-ba-muted md:size-[22px]'
              aria-hidden='true'
            />
            <label htmlFor='home-search' className='sr-only'>
              Search services and information
            </label>
            <input
              id='home-search'
              type='search'
              enterKeyHint='search'
              autoComplete='off'
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={
                isMd
                  ? 'What do you need? Try “business permit”'
                  : 'What do you need?'
              }
              className='min-w-0 flex-1 bg-transparent text-[15px] text-ba-ink placeholder:text-ba-faint focus:outline-none md:text-[17px] [&::-webkit-search-cancel-button]:hidden'
            />
            <button
              type='submit'
              className='hidden shrink-0 items-center justify-center rounded-[10px] bg-ba-blue px-[26px] py-3.5 text-[15px] leading-[18px] font-semibold text-white transition-colors hover:bg-ba-blue-hover focus-visible:ring-2 focus-visible:ring-ba-blue focus-visible:ring-offset-2 focus-visible:outline-none md:inline-flex'
            >
              Search
            </button>
          </form>

          <div className='hidden flex-wrap items-center gap-2 md:flex'>
            <span className='text-[14px] leading-tight font-medium text-ba-muted'>
              Popular:
            </span>
            {popularSearches.map(p => (
              <Link
                key={p.slug}
                to={popularHref(p)}
                className={cn(chipClass(), 'leading-tight')}
              >
                {p.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Photos: swipe strip on phones, mosaic from md up */}
        <div className='-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2.5 overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:grid md:snap-none md:grid-cols-2 md:gap-3 md:overflow-visible md:px-0 lg:w-[540px] lg:shrink-0 [&::-webkit-scrollbar]:hidden'>
          <PhotoCard
            photo={photos['atiatihan-1']}
            sizes='(min-width: 1024px) 540px, 70vw'
            to='/tourism#festivals'
            priority
            title={
              <>
                <span className='md:hidden'>Ati-Atihan</span>
                <span className='hidden md:inline'>Ati-Atihan, Kalibo</span>
              </>
            }
            subtitle={<span className='hidden md:inline'>Every January</span>}
            className={cn(stripCard, 'md:col-span-2 md:h-[300px]')}
          />
          <PhotoCard
            photo={photos['boracay-1']}
            sizes='(min-width: 1024px) 264px, 45vw'
            to='/tourism/malay'
            priority
            title='Boracay'
            className={cn(stripCard, 'md:h-[180px]')}
          />
          <PhotoCard
            photo={photos['cathedral-0']}
            sizes='(min-width: 1024px) 264px, 45vw'
            to='/tourism/kalibo'
            priority
            title='Kalibo Cathedral'
            className={cn(stripCard, 'md:h-[180px]')}
          />
        </div>
      </div>
    </section>
  );
};

export default HomeHero;
