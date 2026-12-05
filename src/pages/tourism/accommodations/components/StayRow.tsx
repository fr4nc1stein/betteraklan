import { FC } from 'react';

import { Link } from 'react-router-dom';

import { BedIcon, MapIcon, MapPinIcon, NavigationIcon } from 'lucide-react';

import { IconTile } from '@/components/site';

import { cn } from '@/lib/utils';

import { NotListed } from '@/components/site';

import { exploreHref } from '../../components/tourismNav';
import { Stay, directionsUrl, hasPin } from './stayData';

/** One trust badge per place: how precise its map pin is. */
export const PinBadge: FC<{ stay: Stay }> = ({ stay }) => {
  if (!hasPin(stay)) return null;
  const exact = stay.precision === 'exact';
  return (
    <span
      className={cn(
        'inline-flex items-center gap-[5px] rounded-full px-[9px] py-[3px] text-[12px] font-semibold whitespace-nowrap',
        exact ? 'bg-[#ecfdf3] text-[#067647]' : 'bg-[#fffaeb] text-[#b54708]'
      )}
    >
      <span
        className={cn(
          'size-[7px] shrink-0 rounded-full',
          exact ? 'bg-ba-green' : 'bg-[#f79009]'
        )}
        aria-hidden='true'
      />
      {exact
        ? 'Exact pin'
        : stay.precision === 'municipality'
          ? 'Approximate pin · town centre'
          : 'Approximate pin · barangay centre'}
    </span>
  );
};

interface StayRowProps {
  stay: Stay;
  selected: boolean;
  onShowOnMap: (stay: Stay) => void;
}

/** Figma: "Stay row" — one DOT-listed place to stay. */
export const StayRow: FC<StayRowProps> = ({ stay, selected, onShowOnMap }) => {
  const pinned = hasPin(stay);
  const linkCls =
    'inline-flex items-center gap-1.5 text-[14px] font-semibold whitespace-nowrap text-ba-blue hover:underline';

  return (
    <article
      id={`stay-${stay.id}`}
      aria-current={selected ? 'true' : undefined}
      className={cn(
        'grid scroll-mt-28 grid-cols-[auto_minmax(0,1fr)] gap-x-3.5 gap-y-3 rounded-[14px] border px-4 py-4 transition-colors sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:px-[18px]',
        selected
          ? 'border-ba-blue bg-ba-blue-weak shadow-[inset_0_0_0_1px_var(--color-ba-blue)]'
          : 'border-ba-line bg-white'
      )}
    >
      <IconTile icon={BedIcon} />

      <div className='flex min-w-0 flex-col gap-[5px]'>
        <h3 className='text-[16px] leading-[21px] font-bold text-ba-ink'>
          {stay.name}
        </h3>
        <p className='text-[14px] leading-5 text-ba-muted'>{stay.address}</p>
        <div className='flex flex-wrap items-center gap-2 pt-1'>
          {stay.locality && (
            <span className='rounded-full border border-ba-line bg-ba-surface px-[9px] py-[3px] text-[12px] font-semibold whitespace-nowrap text-ba-body'>
              {stay.locality.replace(' (other)', '')}
            </span>
          )}
          <PinBadge stay={stay} />
        </div>
      </div>

      <div className='col-start-2 flex flex-wrap items-center gap-x-5 gap-y-2 sm:col-start-3 sm:row-start-1 sm:flex-col sm:flex-nowrap sm:items-end sm:gap-2.5'>
        {pinned ? (
          <>
            <button
              type='button'
              onClick={() => onShowOnMap(stay)}
              className={linkCls}
              aria-label={`Show ${stay.name} on the map`}
            >
              <MapPinIcon className='size-[15px]' aria-hidden='true' />
              Show on map
            </button>
            <a
              href={directionsUrl(stay.lat as number, stay.lon as number)}
              target='_blank'
              rel='noreferrer'
              className={linkCls}
              aria-label={`Directions to ${stay.name} (OpenStreetMap)`}
            >
              <NavigationIcon className='size-[15px]' aria-hidden='true' />
              Directions
            </a>
            <Link
              // Explore numbers stays by their index in accommodations.json, as stayData does
              to={exploreHref({ layer: 'stay', sel: `stay-${stay.id}` })}
              className={linkCls}
              aria-label={`Plan a trip with ${stay.name} on the Explore map`}
            >
              <MapIcon className='size-[15px]' aria-hidden='true' />
              Explore map
            </Link>
          </>
        ) : (
          <NotListed label='Pin not listed yet' className='text-[13px]' />
        )}
      </div>
    </article>
  );
};
