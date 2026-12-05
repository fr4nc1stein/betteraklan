import { FC, useState } from 'react';

import { Link } from 'react-router-dom';

import { MapIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

import type { Spot } from '@/data/tourism/towns';

import { FACT_ICONS } from './kindMeta';
import { exploreHref } from './tourismNav';
import { KindChip, PlacePhoto } from './kinds';

/**
 * Figma: "Spot row" — photo, type, title, description, "Good to know" facts
 * pulled out of the text, and a link to our own map. Stacks on phones.
 */
export const SpotRow: FC<{
  spot: Spot;
  /** Town slug, for the map link */
  town: string;
  priority?: boolean;
}> = ({ spot, town, priority }) => {
  const [open, setOpen] = useState(false);
  // Curated summaries are short; long official texts get a toggle
  const long = spot.description.length > 200;

  return (
    <article
      id={spot.id}
      className='flex scroll-mt-24 flex-col overflow-hidden rounded-[18px] border border-ba-line bg-white md:flex-row md:gap-5 md:p-4'
    >
      <PlacePhoto
        photo={spot.photo}
        kind={spot.kind}
        priority={priority}
        className='h-[200px] w-full shrink-0 md:h-[150px] md:w-[220px] md:rounded-xl'
      />
      <div className='flex min-w-0 flex-1 flex-col items-start gap-2 px-5 pt-[18px] pb-5 md:p-0 md:pt-1'>
        <KindChip kind={spot.kind} />
        <h3 className='text-[20px] leading-[26px] font-bold text-ba-ink'>
          {spot.title}
        </h3>
        <p
          className={cn(
            'text-[15px] leading-[22px] text-ba-muted',
            !open && long && 'line-clamp-3'
          )}
        >
          {spot.description}
        </p>
        {long && (
          <button
            type='button'
            onClick={() => setOpen(o => !o)}
            aria-expanded={open}
            className='-mt-1 text-sm font-semibold text-ba-blue hover:underline'
          >
            {open ? 'Show less' : 'Read more'}
          </button>
        )}
        {spot.facts.length > 0 && (
          <ul className='flex flex-wrap gap-x-4 gap-y-2 pt-0.5'>
            {spot.facts.map(fact => {
              const Icon = FACT_ICONS[fact.icon];
              return (
                <li
                  key={fact.text}
                  className='flex items-center gap-1.5 text-[13px] font-medium text-ba-body'
                >
                  <Icon
                    className={cn(
                      'size-[15px] shrink-0',
                      fact.icon === 'ticket' ? 'text-ba-rust' : 'text-ba-muted'
                    )}
                    aria-hidden='true'
                  />
                  {fact.text}
                </li>
              );
            })}
          </ul>
        )}
        <div className='flex items-center gap-4 pt-1'>
          <Link
            to={exploreHref({ town, sel: spot.mapId })}
            className='inline-flex items-center gap-1.5 text-sm font-semibold text-ba-blue hover:underline'
          >
            <MapIcon className='size-4' aria-hidden='true' />
            <span className='md:hidden'>See on Aklan map</span>
            <span className='hidden md:inline'>See on map</span>
          </Link>
        </div>
      </div>
    </article>
  );
};
