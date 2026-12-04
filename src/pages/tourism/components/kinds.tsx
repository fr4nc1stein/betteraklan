import { FC } from 'react';

import { CameraIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

import { Photo, photoCredit } from '@/data/photos';
import type { ChipKind } from '@/data/tourism/towns';

import { KIND_META } from './kindMeta';

/** Small coloured type chip ("Beach", "Festival", …). */
export const KindChip: FC<{ kind: ChipKind; className?: string }> = ({
  kind,
  className,
}) => {
  const meta = KIND_META[kind];
  const Icon = meta.icon;
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs leading-none font-semibold',
        meta.chip,
        className
      )}
    >
      <Icon className='size-3.5' aria-hidden='true' />
      {meta.label}
    </span>
  );
};

/**
 * A real photo (with its credit as a tooltip), or the coloured stand-in for
 * that kind of place with a "Photo needed" tag asking for help.
 */
export const PlacePhoto: FC<{
  photo?: Photo;
  kind: ChipKind;
  className?: string;
  /** Smaller tag for thumbnails */
  compact?: boolean;
  priority?: boolean;
}> = ({ photo, kind, className, compact, priority }) => {
  if (photo)
    return (
      <div className={cn('relative overflow-hidden bg-ba-line', className)}>
        <img
          src={photo.src}
          srcSet={photo.srcSet}
          sizes='(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw'
          alt={photo.title}
          title={photoCredit(photo)}
          loading={priority ? 'eager' : 'lazy'}
          className='absolute inset-0 size-full object-cover'
        />
      </div>
    );

  const meta = KIND_META[kind];
  const Icon = meta.icon;
  return (
    <div
      className={cn(
        'relative overflow-hidden bg-gradient-to-b',
        meta.gradient,
        className
      )}
    >
      {/* Rolling "land" shapes */}
      <span
        className='absolute -bottom-[45%] -left-[15%] h-[85%] w-[75%] rounded-[50%] bg-black/15'
        aria-hidden='true'
      />
      <span
        className='absolute -right-[20%] -bottom-[50%] h-[80%] w-[70%] rounded-[50%] bg-black/20'
        aria-hidden='true'
      />
      <span
        className='absolute top-[12%] right-[12%] aspect-square w-[16%] max-w-12 min-w-2.5 rounded-full bg-white/40'
        aria-hidden='true'
      />
      <Icon
        className={cn(
          'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white',
          compact ? 'size-7' : 'size-10'
        )}
        strokeWidth={1.75}
        aria-hidden='true'
      />
      <span
        className={cn(
          'absolute flex items-center gap-1.5 rounded-full bg-[rgba(11,27,63,0.7)] text-xs font-semibold whitespace-nowrap text-white',
          compact
            ? 'bottom-1.5 left-1.5 p-1'
            : 'bottom-3 left-3 py-[5px] pr-2.5 pl-2'
        )}
      >
        <CameraIcon className='size-3.5' aria-hidden='true' />
        {compact ? (
          <span className='sr-only'>Photo needed</span>
        ) : (
          'Photo needed'
        )}
      </span>
    </div>
  );
};
