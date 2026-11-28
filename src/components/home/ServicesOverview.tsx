import { FC } from 'react';

import { Link } from 'react-router-dom';

import { ArrowRightIcon, ChevronRightIcon } from 'lucide-react';

import { ArrowLink, SectionHeader, buttonSecondary } from '@/components/site';

import { cn } from '@/lib/utils';

import { categoryTiles, featuredServices, serviceCount } from './homeData';

/**
 * Figma: Services (71:4720 desktop, 73:4940 phone). Featured service guides
 * next to the category tiles.
 */
const ServicesOverview: FC = () => (
  <section aria-labelledby='home-services' className='bg-white'>
    <div className='ba-container flex flex-col gap-3.5 py-7 md:gap-8 md:py-[72px]'>
      <div className='flex items-end justify-between gap-8'>
        <SectionHeader
          id='home-services'
          className='min-w-0 flex-1'
          eyebrow='Services'
          title='What do you need to do?'
          description={
            <span className='hidden md:inline'>
              Plain-language guides with the office, requirements and how long
              it takes.
            </span>
          }
        />
        <ArrowLink to='/services' className='mb-0.5 hidden md:inline-flex'>
          All {serviceCount} services
        </ArrowLink>
      </div>

      <div className='flex flex-col gap-3.5 md:gap-8 lg:flex-row lg:items-start'>
        {/* Featured services */}
        <div className='rounded-2xl border border-ba-line px-3.5 md:rounded-[20px] md:px-6 md:py-2 lg:w-[560px] lg:shrink-0'>
          <h3 className='hidden pt-2.5 pb-px text-[18px] leading-tight font-bold text-ba-ink md:block'>
            Featured services
          </h3>
          <ul>
            {featuredServices.map((s, i) => (
              <li
                key={s.slug}
                className={cn(
                  'border-ba-line md:border-t',
                  !s.phone && 'hidden md:block',
                  // first visible phone row has no divider
                  i > 0 && 'border-t'
                )}
              >
                <Link
                  to={`/services/${s.slug}`}
                  className='group flex items-center gap-2.5 py-[13px] md:gap-3 md:py-3.5'
                >
                  <span className='flex min-w-0 flex-1 flex-col gap-px leading-tight md:gap-0.5'>
                    <span className='text-[15px] font-semibold text-ba-ink group-hover:text-ba-blue group-hover:underline md:text-[16px]'>
                      {s.title}
                    </span>
                    <span className='text-[12px] text-ba-muted md:text-[13px]'>
                      {s.time ? (
                        <>
                          <span className='hidden md:inline'>
                            {s.category}
                            <span className='mx-1.5'>·</span>
                          </span>
                          {s.time}
                        </>
                      ) : (
                        <>
                          {s.category}
                          <span className='hidden md:inline'>
                            <span className='mx-1.5'>·</span>
                            {s.trust}
                          </span>
                        </>
                      )}
                    </span>
                  </span>
                  <ChevronRightIcon
                    className='size-4 shrink-0 text-ba-faint transition-transform group-hover:translate-x-0.5 group-hover:text-ba-blue md:size-[18px]'
                    aria-hidden='true'
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Categories */}
        <ul className='grid flex-1 grid-cols-2 gap-2.5 md:gap-4'>
          {categoryTiles.map(c => (
            <li key={c.slug} className={cn(!c.phone && 'hidden md:block')}>
              <Link
                to={c.href}
                className='group flex h-full items-center gap-2.5 rounded-[14px] bg-ba-surface p-3 transition-colors hover:bg-ba-blue-weak md:gap-3 md:rounded-2xl md:p-4'
              >
                <span
                  className='flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-white text-ba-blue md:size-10 md:rounded-[10px]'
                  aria-hidden='true'
                >
                  <c.icon className='size-4 md:size-5' />
                </span>
                <span className='flex min-w-0 flex-1 flex-col gap-0.5 leading-tight'>
                  <span className='text-[14px] font-bold text-ba-ink group-hover:text-ba-blue md:text-[15px]'>
                    <span className='md:hidden'>{c.short}</span>
                    <span className='hidden md:inline'>{c.title}</span>
                  </span>
                  <span className='hidden text-[13px] text-ba-muted md:block'>
                    {c.description}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <Link
        to='/services'
        className={cn(
          buttonSecondary,
          'w-full py-3 text-[15px] leading-[18px] md:hidden'
        )}
      >
        All {serviceCount} services
        <ArrowRightIcon className='size-4' aria-hidden='true' />
      </Link>
    </div>
  </section>
);

export default ServicesOverview;
