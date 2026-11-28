import { FC } from 'react';

import { Link } from 'react-router-dom';

import { ArrowRightIcon, BuildingIcon, PhoneIcon } from 'lucide-react';

import { ArrowLink, SectionHeader } from '@/components/site';

import { cn } from '@/lib/utils';

import { departmentCount, leaders, telHref } from './homeData';

const AVATAR_TONES = ['bg-ba-blue', 'bg-[#0e7490]'];

/**
 * Figma: Leaders (71:5054). Governor and vice governor with a call button,
 * plus a shortcut into the department directory. Desktop/tablet only in the
 * design; phones get these from the Government menu.
 */
const Leaders: FC = () => (
  <section aria-labelledby='home-leaders' className='hidden bg-white md:block'>
    <div className='ba-container flex flex-col gap-7 pt-[72px] pb-14'>
      <div className='flex items-end justify-between gap-8'>
        <SectionHeader
          id='home-leaders'
          className='min-w-0 flex-1'
          eyebrow='Provincial government'
          title='Who to contact'
        />
        <ArrowLink to='/government/elected-officials' className='mb-0.5'>
          All elected officials
        </ArrowLink>
      </div>

      <ul className='grid grid-cols-2 gap-5 lg:grid-cols-3'>
        {leaders.map((l, i) => (
          <li
            key={l.role}
            className='flex items-center gap-4 rounded-[18px] border border-ba-line p-5'
          >
            <span
              className={cn(
                'flex size-14 shrink-0 items-center justify-center rounded-full text-[20px] font-bold text-white',
                AVATAR_TONES[i % AVATAR_TONES.length]
              )}
              aria-hidden='true'
            >
              {l.initials}
            </span>
            <span className='flex min-w-0 flex-1 flex-col gap-[3px] leading-tight'>
              <span className='text-[13px] font-semibold text-ba-blue'>
                {l.role}
              </span>
              <span className='text-[17px] font-bold text-ba-ink'>
                {l.name}
              </span>
            </span>
            {l.phone && (
              <a
                href={telHref(l.phone)}
                aria-label={`Call the ${l.role}, ${l.phone}`}
                title={l.phone}
                className='inline-flex shrink-0 items-center gap-2 rounded-[10px] border border-ba-line bg-white px-3.5 py-[9px] text-[14px] leading-tight font-semibold text-ba-ink transition-colors hover:bg-ba-surface focus-visible:ring-2 focus-visible:ring-ba-blue focus-visible:outline-none'
              >
                <PhoneIcon className='size-[15px]' aria-hidden='true' />
                Call
              </a>
            )}
          </li>
        ))}
        <li className='col-span-2 lg:col-span-1'>
          <Link
            to='/government/departments'
            className='group flex h-full items-center gap-4 rounded-[18px] bg-ba-blue-weak p-5 transition-colors hover:bg-[#e2ecff] focus-visible:ring-2 focus-visible:ring-ba-blue focus-visible:outline-none'
          >
            <span
              className='flex size-[52px] shrink-0 items-center justify-center rounded-[14px] bg-white text-ba-blue'
              aria-hidden='true'
            >
              <BuildingIcon className='size-6' />
            </span>
            <span className='flex min-w-0 flex-1 flex-col gap-[3px]'>
              <span className='text-[17px] leading-tight font-bold text-ba-ink group-hover:text-ba-blue'>
                Find an office
              </span>
              <span className='text-[13px] leading-[19px] text-ba-muted'>
                {departmentCount} provincial offices with heads and local
                numbers
              </span>
            </span>
            <ArrowRightIcon
              className='size-5 shrink-0 text-ba-blue transition-transform group-hover:translate-x-0.5'
              aria-hidden='true'
            />
          </Link>
        </li>
      </ul>
    </div>
  </section>
);

export default Leaders;
