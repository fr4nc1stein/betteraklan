import { FC } from 'react';

import { Link } from 'react-router-dom';

import { ArrowRightIcon, CalendarIcon } from 'lucide-react';

import { PhotoCard, SectionHeader, buttonPrimary } from '@/components/site';

import { cn } from '@/lib/utils';

import { photos } from '@/data/photos';

import { boracayStays } from './homeData';

const smallCard = 'h-[140px] rounded-2xl md:h-[220px] md:rounded-3xl';

/**
 * Figma: "Visit Aklan" (71:4946 desktop, 73:5058 phone). One large photo and
 * two smaller ones, each linking into Tourism.
 */
const VisitAklan: FC = () => (
  <section aria-labelledby='home-visit' className='bg-white'>
    <div className='ba-container flex flex-col gap-3.5 py-7 md:gap-7 md:py-[72px]'>
      <div className='flex items-end justify-between gap-8'>
        <SectionHeader
          id='home-visit'
          className='min-w-0 flex-1'
          eyebrow='Tourism'
          title='Visit Aklan'
          description={
            <span className='hidden md:inline'>
              White beaches, waterfalls, mangroves and one of the country’s
              oldest festivals.
            </span>
          }
        />
        <div className='hidden shrink-0 items-center gap-4 md:flex'>
          <Link
            to='/tourism#festivals'
            className='inline-flex items-center gap-1.5 text-[15px] font-semibold whitespace-nowrap text-ba-blue hover:underline'
          >
            Festival calendar
            <CalendarIcon className='size-4' aria-hidden='true' />
          </Link>
          <Link to='/tourism' className={cn(buttonPrimary, 'leading-[18px]')}>
            Plan your trip
            <ArrowRightIcon className='size-4' aria-hidden='true' />
          </Link>
        </div>
      </div>

      <div className='grid grid-cols-2 gap-2.5 md:gap-5 lg:grid-cols-[700px_1fr] lg:grid-rows-2'>
        <PhotoCard
          photo={photos['hero-2']}
          to='/tourism/malay'
          size='lg'
          title='Boracay'
          subtitle={
            <>
              <span className='md:hidden'>
                White sand and paraw sailboats at sunset
              </span>
              <span className='hidden md:inline'>
                Four kilometres of white sand, paraw sailboats at sunset, and{' '}
                {boracayStays} places to stay.
              </span>
            </>
          }
          className='col-span-2 h-[240px] md:h-[360px] md:rounded-3xl lg:col-span-1 lg:row-span-2 lg:h-[460px]'
        />
        <PhotoCard
          photo={photos['atiatihan-0']}
          to='/tourism#festivals'
          title={
            <>
              <span className='md:hidden'>Ati-Atihan</span>
              <span className='hidden md:inline'>Ati-Atihan Festival</span>
            </>
          }
          subtitle={
            <span className='hidden md:inline'>
              Kalibo · peaks on the 3rd Sunday of January
            </span>
          }
          className={smallCard}
        />
        <PhotoCard
          photo={photos['jawili-0']}
          to='/tourism/tangalan'
          title='Jawili Falls'
          subtitle={
            <span className='hidden md:inline'>
              Tangalan · seven cascading pools
            </span>
          }
          className={smallCard}
        />
      </div>

      <Link
        to='/tourism'
        className={cn(buttonPrimary, 'w-full leading-[18px] md:hidden')}
      >
        Plan your trip
        <ArrowRightIcon className='size-4' aria-hidden='true' />
      </Link>
    </div>
  </section>
);

export default VisitAklan;
