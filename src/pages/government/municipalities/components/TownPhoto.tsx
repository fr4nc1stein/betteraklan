import { Building2Icon, CameraIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

import { photoCredit } from '@/data/photos';

import type { Town } from '../../lib/directory';

/** Photo slot: the town's real photo, or a stand-in asking for one. */
export default function TownPhoto({
  town,
  className,
  priority,
}: {
  town: Town;
  className?: string;
  priority?: boolean;
}) {
  return town.photo ? (
    <img
      src={town.photo.src}
      srcSet={town.photo.srcSet}
      sizes='(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw'
      alt={town.photo.title}
      title={photoCredit(town.photo)}
      loading={priority ? 'eager' : 'lazy'}
      className={cn('size-full object-cover', className)}
    />
  ) : (
    <span
      className={cn(
        'relative flex size-full items-center justify-center bg-gradient-to-b from-[#93c5fd] to-[#1e3a8a] text-white',
        className
      )}
    >
      <Building2Icon className='size-10' aria-hidden='true' />
      <span className='absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[rgba(11,27,63,0.7)] py-[5px] pr-2.5 pl-2 text-xs font-semibold'>
        <CameraIcon className='size-3.5' aria-hidden='true' />
        Photo needed
      </span>
    </span>
  );
}
