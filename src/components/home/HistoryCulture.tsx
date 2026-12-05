import { FC } from 'react';

import { ArrowLink, PhotoCard } from '@/components/site';

import { photos } from '@/data/photos';

import { historyEvents } from './homeData';

/**
 * Figma: "History & culture" (71:5098). A short timeline that ends with
 * Aklan Day (1956). Desktop/tablet only in the design.
 */
const HistoryCulture: FC = () => (
  <section
    aria-labelledby='home-history'
    className='hidden bg-ba-warm md:block'
  >
    <div className='ba-container flex flex-col gap-10 py-[72px] lg:flex-row lg:items-center lg:gap-12'>
      <PhotoCard
        photo={photos['museo-1']}
        size='lg'
        title='Museo It Akean'
        subtitle='Aklan’s provincial museum, Kalibo'
        className='h-[380px] rounded-3xl lg:w-[520px] lg:shrink-0'
      />

      <div className='flex min-w-0 flex-1 flex-col items-start gap-5'>
        <div className='flex flex-col gap-5'>
          <p className='text-[13px] leading-tight font-bold tracking-[1.04px] text-ba-rust uppercase'>
            History &amp; culture
          </p>
          <h2
            id='home-history'
            className='text-[36px] leading-tight font-extrabold tracking-[-0.54px] text-ba-ink'
          >
            Where Aklan comes from
          </h2>
        </div>

        <ol className='flex flex-col gap-5'>
          {historyEvents.map(e => (
            <li key={e.year} className='flex items-start gap-[18px]'>
              <span className='flex w-[116px] shrink-0 justify-center rounded-full border border-[#f9dbc3] bg-white px-3 py-1.5 text-[13px] leading-tight font-bold whitespace-nowrap text-ba-rust'>
                {e.year}
              </span>
              <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
                <span className='text-[17px] leading-tight font-bold text-ba-ink'>
                  {e.title}
                </span>
                <span className='text-[14px] leading-[21px] text-ba-muted'>
                  {e.description}
                </span>
              </span>
            </li>
          ))}
        </ol>

        <ArrowLink to='/about-aklan#history'>Read the full history</ArrowLink>
      </div>
    </div>
  </section>
);

export default HistoryCulture;
