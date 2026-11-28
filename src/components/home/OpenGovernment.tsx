import { FC } from 'react';

import { Link } from 'react-router-dom';

import { ArrowLink, SectionHeader } from '@/components/site';

import { openGovStats } from './homeData';

/**
 * Figma: "Open government" (71:5015 desktop, 73:5116 phone). Headline numbers
 * from the repo's own data, each linking to where it comes from.
 */
const OpenGovernment: FC = () => (
  <section aria-labelledby='home-open-gov' className='bg-ba-navy'>
    <div className='ba-container flex flex-col gap-4 py-7 md:gap-8 md:py-[72px]'>
      <div className='flex items-end justify-between gap-8'>
        <SectionHeader
          id='home-open-gov'
          className='min-w-0 flex-1'
          tone='dark'
          eyebrow='Open government'
          title='See how Aklan is run'
          description={
            <span className='hidden md:inline'>
              Numbers from public records, each with its source.
            </span>
          }
        />
        <nav
          aria-label='Open government'
          className='mb-0.5 hidden shrink-0 items-center gap-5 md:flex'
        >
          <ArrowLink to='/transparency/budget' tone='white'>
            Budget
          </ArrowLink>
          <ArrowLink to='/transparency/procurement' tone='white'>
            Procurement
          </ArrowLink>
          <ArrowLink to='/statistics' tone='white'>
            Statistics
          </ArrowLink>
        </nav>
      </div>

      <ul className='grid grid-cols-2 gap-2.5 md:gap-5 lg:grid-cols-4'>
        {openGovStats.map(s => (
          <li key={s.label}>
            <Link
              to={s.href}
              className='flex h-full flex-col gap-0.5 rounded-[14px] border border-white/14 bg-white/7 p-3.5 transition-colors hover:border-white/30 hover:bg-white/12 focus-visible:ring-2 focus-visible:ring-ba-gold focus-visible:outline-none md:gap-1.5 md:rounded-[18px] md:p-[22px]'
            >
              <span className='text-[24px] leading-[1.2] font-extrabold tracking-[-0.36px] text-white md:text-[38px] md:tracking-[-0.57px]'>
                {s.value}
              </span>
              <span className='text-[13px] leading-tight text-ba-notice-text md:text-[15px] md:font-semibold md:text-white'>
                <span className='md:hidden'>{s.short}</span>
                <span className='hidden md:inline'>{s.label}</span>
              </span>
              <span className='hidden text-[13px] leading-tight text-[#9fb0d0] md:block'>
                {s.source}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default OpenGovernment;
