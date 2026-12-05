import { FC } from 'react';

import { Link, useNavigate } from 'react-router-dom';

import {
  ArrowRightIcon,
  ChevronDownIcon,
  MapIcon,
  MapPinIcon,
  PhoneIcon,
} from 'lucide-react';

import { SectionHeader } from '@/components/site';

import { config } from '@/lib/lguConfig';

import { photoCredit } from '@/data/photos';

import { Town, featuredTowns, telHref, towns } from './homeData';

const TownPicker: FC<{ className?: string }> = ({ className }) => {
  const navigate = useNavigate();
  return (
    <div className={className}>
      <label htmlFor='home-town-picker' className='sr-only'>
        Choose your town
      </label>
      <div className='relative'>
        <MapPinIcon
          className='pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-ba-blue'
          aria-hidden='true'
        />
        <select
          id='home-town-picker'
          defaultValue=''
          onChange={e => {
            if (e.target.value)
              navigate(`/government/municipalities/${e.target.value}`);
          }}
          className='w-full cursor-pointer appearance-none rounded-xl border border-ba-line bg-white py-3 pr-11 pl-[44px] text-[15px] leading-tight font-semibold text-ba-ink transition-colors hover:border-ba-blue-line focus-visible:border-ba-blue focus-visible:ring-2 focus-visible:ring-ba-blue/20 focus-visible:outline-none'
        >
          <option value='' disabled>
            Choose your town
          </option>
          {towns.map(t => (
            <option key={t.slug} value={t.slug}>
              {t.name}
            </option>
          ))}
        </select>
        <ChevronDownIcon
          className='pointer-events-none absolute top-1/2 right-4 size-[18px] -translate-y-1/2 text-ba-muted'
          aria-hidden='true'
        />
      </div>
    </div>
  );
};

const TownCard: FC<{ town: Town }> = ({ town }) => (
  <li className='relative flex w-[230px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-ba-line bg-white transition-shadow focus-within:ring-2 focus-within:ring-ba-blue hover:shadow-[0_8px_20px_rgba(10,23,51,0.08)] md:w-auto md:min-w-0 md:rounded-[18px]'>
    <div className='h-[120px] bg-ba-line md:h-[150px]'>
      {town.photo && (
        <img
          src={town.photo.src}
          srcSet={town.photo.srcSet}
          sizes='(min-width: 1024px) 230px, 180px'
          alt={town.photo.title}
          title={photoCredit(town.photo)}
          loading='lazy'
          className='size-full object-cover'
        />
      )}
    </div>
    <div className='flex flex-1 flex-col gap-1 px-3.5 pt-3 pb-3.5 md:px-4 md:pt-4 md:pb-[18px]'>
      <h3 className='text-[17px] leading-tight font-bold text-ba-ink md:text-[18px]'>
        {/* Whole card links to the town; phone link sits above it */}
        <Link
          to={`/government/municipalities/${town.slug}`}
          className='after:absolute after:inset-0 hover:underline focus-visible:outline-none'
        >
          {town.name}
        </Link>
      </h3>
      {town.mayor && (
        <p className='hidden text-[13px] leading-[18px] text-ba-muted md:block'>
          Mayor {town.mayor}
        </p>
      )}
      {town.phone ? (
        <a
          href={telHref(town.phone)}
          className='relative z-10 inline-flex items-center gap-1.5 self-start text-[14px] leading-tight font-semibold text-ba-blue hover:underline md:pt-1.5'
        >
          <PhoneIcon className='size-3.5' aria-hidden='true' />
          {town.phone}
        </a>
      ) : (
        <a
          href={`${config.portal.githubUrl}/issues/new?title=${encodeURIComponent(
            `Add town hall number: ${town.name}`
          )}`}
          target='_blank'
          rel='noreferrer'
          className='relative z-10 self-start text-[13px] font-medium text-ba-muted hover:text-ba-blue hover:underline md:pt-1.5'
        >
          Number not listed yet · add it
        </a>
      )}
    </div>
  </li>
);

/**
 * Figma: "Your town" (71:4844 desktop, 73:5015 phone). Four towns with their
 * mayor and town hall number, a picker for all 17, and a link to the list.
 */
const YourTown: FC = () => (
  <section aria-labelledby='home-towns' className='bg-ba-surface'>
    <div className='ba-container flex flex-col gap-3.5 py-7 md:gap-7 md:py-[72px]'>
      <div className='flex flex-col gap-3.5 md:flex-row md:items-end md:justify-between md:gap-8'>
        <SectionHeader
          id='home-towns'
          className='min-w-0 flex-1'
          eyebrow='Your town'
          title='Find your town'
          description={
            <span className='hidden md:inline'>
              Your mayor, the town hall’s number, local services and things to
              do, for each of the {towns.length} municipalities.
            </span>
          }
        />
        <TownPicker className='md:w-[222px] md:shrink-0' />
      </div>

      <ul className='-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:grid md:snap-none md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-[repeat(4,minmax(0,1fr))_200px] [&::-webkit-scrollbar]:hidden'>
        {featuredTowns.map(t => (
          <TownCard key={t.slug} town={t} />
        ))}
        <li className='flex w-[200px] shrink-0 snap-start md:w-auto'>
          <Link
            to='/government/municipalities'
            className='group flex w-full flex-col justify-between gap-6 rounded-2xl bg-ba-blue p-[22px] text-white transition-colors hover:bg-ba-blue-hover focus-visible:ring-2 focus-visible:ring-ba-blue focus-visible:ring-offset-2 focus-visible:outline-none md:rounded-[18px]'
          >
            <span
              className='flex size-11 items-center justify-center rounded-xl bg-white text-ba-blue'
              aria-hidden='true'
            >
              <MapIcon className='size-[22px]' />
            </span>
            <span className='flex flex-col gap-1.5'>
              <span className='text-[20px] leading-tight font-extrabold'>
                All {towns.length} towns
              </span>
              <span className='hidden text-[14px] leading-5 text-[#dce6ff] md:block'>
                {towns[0]?.name} to {towns[towns.length - 1]?.name}, on a map or
                in a list
              </span>
              <span className='inline-flex items-center gap-1.5 text-[14px] leading-tight font-semibold group-hover:underline'>
                See all
                <ArrowRightIcon className='size-4' aria-hidden='true' />
              </span>
            </span>
          </Link>
        </li>
      </ul>
    </div>
  </section>
);

export default YourTown;
