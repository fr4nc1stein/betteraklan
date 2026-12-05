import { FC } from 'react';

import { Link } from 'react-router-dom';

import { ArrowRightIcon, MapIcon, MapPinIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

import { photos } from '@/data/photos';
import { TopPlace, townBySlug } from '@/data/tourism/towns';

import { KindChip, PlacePhoto } from './kinds';
import { exploreHref } from './tourismNav';

/**
 * Figma: "Place card" — photo, type chip, title, town, one-line description,
 * "See on Aklan map" (our own map) and Details (the town page at that spot).
 */
export const PlaceCard: FC<{
  place: TopPlace;
  className?: string;
  priority?: boolean;
}> = ({ place, className, priority }) => {
  const town = townBySlug(place.town);
  const details = `/tourism/${place.town}#${place.hash}`;
  const mapId = town?.spots.find(s => s.id === place.hash)?.mapId;
  return (
    <article
      className={cn(
        'flex flex-col overflow-hidden rounded-2xl border border-ba-line bg-white shadow-[0_4px_14px_-4px_rgba(10,23,51,0.05)]',
        className
      )}
    >
      <Link to={details} tabIndex={-1} aria-hidden='true'>
        <PlacePhoto
          photo={photos[place.photo]}
          kind={place.kind}
          className='h-[200px] w-full'
          priority={priority}
        />
      </Link>
      <div className='flex flex-1 flex-col gap-2.5 px-5 pt-[18px] pb-5'>
        <KindChip kind={place.kind} />
        <h3 className='text-[19px] leading-6 font-bold text-ba-ink'>
          <Link to={details} className='hover:text-ba-blue'>
            {place.name}
          </Link>
        </h3>
        <p className='flex items-center gap-1.5 text-sm text-ba-muted'>
          <MapPinIcon className='size-3.5 shrink-0' aria-hidden='true' />
          {place.where ?? town?.name}
        </p>
        <p className='flex-1 text-[15px] leading-[22px] text-ba-muted'>
          {place.description}
        </p>
        <div className='flex items-center justify-between pt-1.5'>
          <Link
            to={exploreHref({ town: place.town, sel: mapId })}
            className='inline-flex items-center gap-1.5 text-sm font-semibold text-ba-blue hover:underline'
          >
            <MapIcon className='size-4' aria-hidden='true' />
            See on Aklan map
          </Link>
          <Link
            to={details}
            className='inline-flex items-center gap-1 text-sm font-semibold text-ba-ink hover:text-ba-blue'
            aria-label={`Details: ${place.name}`}
          >
            Details
            <ArrowRightIcon className='size-4' aria-hidden='true' />
          </Link>
        </div>
      </div>
    </article>
  );
};
