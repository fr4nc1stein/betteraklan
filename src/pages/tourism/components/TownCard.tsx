import { FC } from 'react';

import { Link } from 'react-router-dom';

import {
  ChevronRightIcon,
  MapPinIcon,
  SparklesIcon,
  UtensilsIcon,
} from 'lucide-react';

import { cn } from '@/lib/utils';

import type { Town } from '@/data/tourism/towns';

import { PlacePhoto } from './kinds';

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/**
 * Figma: "Town card" — photo, name, what it is known for, and counts.
 * "Local food" is hidden when the town has no listed products.
 */
export const TownCard: FC<{ town: Town; className?: string }> = ({
  town,
  className,
}) => (
  <Link
    to={`/tourism/${town.slug}`}
    className={cn(
      'group flex items-center gap-3.5 rounded-2xl border border-ba-line bg-white py-3 pr-4 pl-3 transition-colors hover:border-ba-blue-line hover:bg-ba-blue-weak/40',
      className
    )}
  >
    <PlacePhoto
      photo={town.photo}
      kind='beach'
      compact
      className='size-[88px] shrink-0 rounded-xl'
    />
    <span className='flex min-w-0 flex-1 flex-col gap-1'>
      <span className='text-[17px] font-bold text-ba-ink group-hover:text-ba-blue'>
        {town.name}
      </span>
      <span className='line-clamp-2 text-[13px] leading-[18px] text-ba-muted'>
        {town.knownFor}
      </span>
      <span className='-mr-8 flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs font-medium text-ba-muted'>
        <span className='inline-flex items-center gap-1'>
          <SparklesIcon className='size-[13px]' aria-hidden='true' />
          {plural(town.festivals.length, 'festival')}
        </span>
        <span className='inline-flex items-center gap-1'>
          <MapPinIcon className='size-[13px]' aria-hidden='true' />
          {plural(town.spots.length, 'spot')}
        </span>
        {town.products.length > 0 && (
          <span className='inline-flex items-center gap-1'>
            <UtensilsIcon className='size-[13px]' aria-hidden='true' />
            Local food
          </span>
        )}
      </span>
    </span>
    <ChevronRightIcon
      className='size-[18px] shrink-0 text-ba-faint group-hover:text-ba-blue'
      aria-hidden='true'
    />
  </Link>
);
