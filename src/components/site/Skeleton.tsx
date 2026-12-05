import { CSSProperties, FC } from 'react';

import { cn } from '@/lib/utils';

/* -------------------------------------------------------------------------- */
/* Building blocks                                                            */
/* -------------------------------------------------------------------------- */

interface SkeletonProps {
  className?: string;
  style?: CSSProperties;
  /** Darker block for use on navy or photo backgrounds */
  tone?: 'light' | 'dark';
}

/**
 * A placeholder block with a soft highlight sweeping across. Give it the size
 * and radius of what will replace it (e.g. `h-5 w-40 rounded-md`). Purely
 * decorative: wrap groups in an element with `aria-busy` and a text label.
 */
export const Skeleton: FC<SkeletonProps> = ({
  className,
  style,
  tone = 'light',
}) => (
  <span
    aria-hidden='true'
    style={style}
    className={cn(
      'relative block overflow-hidden rounded-md',
      tone === 'dark' ? 'bg-white/10' : 'bg-[#eef1f6]',
      'before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:to-transparent motion-reduce:before:hidden',
      tone === 'dark' ? 'before:via-white/10' : 'before:via-white/70',
      className
    )}
  />
);

/** A few lines of text; the last one shorter, like a real paragraph. */
export const SkeletonText: FC<{
  lines?: number;
  className?: string;
  lineClassName?: string;
}> = ({ lines = 3, className, lineClassName }) => (
  <span className={cn('flex flex-col gap-2.5', className)}>
    {Array.from({ length: lines }, (_, i) => (
      <Skeleton
        key={i}
        className={cn(
          'h-4',
          i === lines - 1 && lines > 1 ? 'w-3/5' : 'w-full',
          lineClassName
        )}
      />
    ))}
  </span>
);

/** Same shape as <PageHead />: breadcrumbs, 44px title, one sentence. */
export const PageHeadSkeleton: FC<{ withChips?: boolean }> = ({
  withChips,
}) => (
  <div className='ba-container pt-6 pb-6 md:pt-9 md:pb-7'>
    <span className='flex items-center gap-2'>
      <Skeleton className='h-3.5 w-12' />
      <Skeleton className='h-3.5 w-24' />
    </span>
    <Skeleton className='mt-4 h-9 w-2/3 max-w-[520px] rounded-lg md:h-12' />
    <SkeletonText
      lines={2}
      className='mt-4 max-w-[760px]'
      lineClassName='h-4 md:h-5'
    />
    {withChips && (
      <span className='mt-6 flex flex-wrap gap-2'>
        {[96, 128, 110, 140, 90].map(w => (
          <Skeleton
            key={w}
            className='h-8 rounded-full'
            // widths vary so it reads as chips, not a bar
            style={{ width: w }}
          />
        ))}
      </span>
    )}
  </div>
);

/** Same shape as the Tourism / Government second-level tab bar. */
export const SectionTabsSkeleton: FC = () => (
  <div className='border-b border-ba-line bg-white'>
    <div className='ba-container flex h-[54px] items-center gap-3 md:h-14'>
      <Skeleton className='hidden h-4 w-28 md:block' />
      {[80, 96, 72, 104, 88].map(w => (
        <Skeleton
          key={w}
          className='h-4 shrink-0 rounded-full'
          style={{ width: w }}
        />
      ))}
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/* Whole-page skeletons, one per kind of page                                  */
/* -------------------------------------------------------------------------- */

const CardSkeleton: FC<{ photo?: boolean }> = ({ photo }) => (
  <span className='flex flex-col overflow-hidden rounded-2xl border border-ba-line bg-white'>
    {photo && <Skeleton className='h-40 rounded-none' />}
    <span className='flex flex-col gap-3 p-4'>
      <Skeleton className='h-5 w-2/3' />
      <SkeletonText lines={2} lineClassName='h-3.5' />
    </span>
  </span>
);

const RowSkeleton: FC = () => (
  <span className='flex items-center gap-4 rounded-2xl border border-ba-line bg-white p-4'>
    <Skeleton className='size-10 shrink-0 rounded-xl' />
    <span className='flex flex-1 flex-col gap-2'>
      <Skeleton className='h-4 w-1/2' />
      <Skeleton className='h-3.5 w-1/3' />
    </span>
    <Skeleton className='hidden h-6 w-24 rounded-full sm:block' />
  </span>
);

/** Home: hero with search + photo mosaic, today cards, a section. */
const HomeSkeleton: FC = () => (
  <>
    <div className='bg-gradient-to-b from-ba-blue-weak to-white'>
      <div className='ba-container grid gap-10 py-10 md:py-14 lg:grid-cols-[1fr_540px] lg:items-center'>
        <span className='flex flex-col gap-5'>
          <Skeleton className='h-7 w-56 rounded-full' />
          <Skeleton className='h-12 w-11/12 rounded-lg md:h-14' />
          <Skeleton className='h-12 w-3/4 rounded-lg md:h-14' />
          <SkeletonText lines={3} lineClassName='h-4 md:h-5' />
          <Skeleton className='h-16 w-full rounded-[14px]' />
        </span>
        <span className='hidden flex-col gap-3 lg:flex'>
          <Skeleton className='h-[300px] rounded-[20px]' />
          <span className='grid grid-cols-2 gap-3'>
            <Skeleton className='h-[180px] rounded-[20px]' />
            <Skeleton className='h-[180px] rounded-[20px]' />
          </span>
        </span>
      </div>
    </div>
    <div className='ba-container grid grid-cols-2 gap-3 pb-10 lg:grid-cols-4 lg:gap-4'>
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className='h-[78px] rounded-2xl' />
      ))}
    </div>
  </>
);

/** Photo hero (tourism overview and town pages) then a card grid. */
const PhotoHeroSkeleton: FC = () => (
  <>
    <div className='bg-ba-navy'>
      <div className='ba-container flex flex-col gap-4 py-12 md:py-16'>
        <Skeleton tone='dark' className='h-3.5 w-36' />
        <Skeleton
          tone='dark'
          className='h-11 w-2/3 max-w-[460px] rounded-lg md:h-14'
        />
        <Skeleton tone='dark' className='h-4 w-full max-w-[620px]' />
        <Skeleton tone='dark' className='h-4 w-1/2 max-w-[420px]' />
        <Skeleton
          tone='dark'
          className='mt-2 h-14 w-full max-w-[640px] rounded-[14px]'
        />
      </div>
    </div>
    <div className='ba-container grid gap-5 py-10 sm:grid-cols-2 lg:grid-cols-3'>
      {Array.from({ length: 6 }, (_, i) => (
        <CardSkeleton key={i} photo />
      ))}
    </div>
  </>
);

/** Search-first lists (services, offices, procurement): filters + rows. */
const ListSkeleton: FC = () => (
  <>
    <PageHeadSkeleton />
    <div className='ba-container grid gap-8 pb-16 lg:grid-cols-[240px_1fr]'>
      <span className='hidden flex-col gap-3 lg:flex'>
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className='h-5 w-full' />
        ))}
      </span>
      <span className='flex flex-col gap-3'>
        <Skeleton className='mb-1 h-12 w-full rounded-xl' />
        {Array.from({ length: 6 }, (_, i) => (
          <RowSkeleton key={i} />
        ))}
      </span>
    </div>
  </>
);

/** Card directories (towns, officials, where to stay). */
const GridSkeleton: FC = () => (
  <>
    <PageHeadSkeleton />
    <div className='ba-container grid gap-5 pb-16 sm:grid-cols-2 lg:grid-cols-3'>
      {Array.from({ length: 6 }, (_, i) => (
        <CardSkeleton key={i} photo />
      ))}
    </div>
  </>
);

/** Numbers and charts (statistics, transparency). */
const DashboardSkeleton: FC = () => (
  <>
    <PageHeadSkeleton withChips />
    <div className='ba-container flex flex-col gap-6 pb-16'>
      <span className='grid grid-cols-2 gap-4 lg:grid-cols-4'>
        {Array.from({ length: 4 }, (_, i) => (
          <span
            key={i}
            className='flex flex-col gap-3 rounded-2xl border border-ba-line p-5'
          >
            <Skeleton className='h-3.5 w-24' />
            <Skeleton className='h-8 w-28 rounded-lg' />
            <Skeleton className='h-3 w-32' />
          </span>
        ))}
      </span>
      <span className='grid gap-6 lg:grid-cols-2'>
        <Skeleton className='h-80 rounded-2xl' />
        <Skeleton className='h-80 rounded-2xl' />
      </span>
    </div>
  </>
);

/** Articles and detail pages: text column plus a side card. */
const ArticleSkeleton: FC = () => (
  <>
    <PageHeadSkeleton />
    <div className='ba-container grid gap-10 pb-16 lg:grid-cols-[1fr_320px]'>
      <span className='flex flex-col gap-8'>
        {Array.from({ length: 3 }, (_, i) => (
          <span key={i} className='flex flex-col gap-4'>
            <Skeleton className='h-7 w-1/3 rounded-lg' />
            <SkeletonText lines={4} lineClassName='h-4' />
          </span>
        ))}
      </span>
      <span className='hidden flex-col gap-3 rounded-2xl border border-ba-line p-5 lg:flex'>
        <Skeleton className='h-5 w-1/2' />
        <SkeletonText lines={5} lineClassName='h-3.5' />
      </span>
    </div>
  </>
);

/** Full-bleed map with the floating layer panel. */
const MapSkeleton: FC = () => (
  <div className='relative h-[calc(100svh-114px)] min-h-[520px] bg-[#e9eef3]'>
    <span className='absolute top-4 left-4 flex w-[min(320px,calc(100%-32px))] flex-col gap-3 rounded-2xl bg-white p-4 shadow-lg'>
      <Skeleton className='h-6 w-2/3' />
      <Skeleton className='h-11 w-full rounded-xl' />
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className='flex items-center gap-3'>
          <Skeleton className='size-8 rounded-full' />
          <Skeleton className='h-4 flex-1' />
          <Skeleton className='h-5 w-9 rounded-full' />
        </span>
      ))}
    </span>
  </div>
);

/* -------------------------------------------------------------------------- */
/* Pick the right skeleton for a URL                                          */
/* -------------------------------------------------------------------------- */

type Kind = 'home' | 'hero' | 'list' | 'grid' | 'dashboard' | 'article' | 'map';

function kindFor(path: string): Kind {
  const p = path.replace(/\/+$/, '') || '/';
  if (p === '/') return 'home';
  if (p === '/map') return 'map';
  if (
    p === '/tourism' ||
    /^\/tourism\/(?!accommodations|getting-here)[^/]+$/.test(p)
  )
    return 'hero';
  if (
    p === '/services' ||
    p === '/search' ||
    p === '/government/departments' ||
    p === '/transparency/procurement' ||
    p === '/transparency/infrastructure'
  )
    return 'list';
  if (
    p === '/government/municipalities' ||
    p === '/government/elected-officials' ||
    p.startsWith('/tourism/accommodations')
  )
    return 'grid';
  if (
    p.startsWith('/statistics') ||
    p === '/transparency' ||
    p === '/transparency/budget'
  )
    return 'dashboard';
  return 'article';
}

const SKELETONS: Record<Kind, FC> = {
  home: HomeSkeleton,
  hero: PhotoHeroSkeleton,
  list: ListSkeleton,
  grid: GridSkeleton,
  dashboard: DashboardSkeleton,
  article: ArticleSkeleton,
  map: MapSkeleton,
};

/**
 * A skeleton shaped like the page at `pathname`. `inSection` means the
 * section layout (e.g. the Tourism tabs) is already on screen.
 */
export const RouteSkeleton: FC<{ pathname: string; inSection?: boolean }> = ({
  pathname,
  inSection,
}) => {
  const Page = SKELETONS[kindFor(pathname)];
  const hasTabs = !inSection && /^\/(tourism|government)(\/|$)/.test(pathname);
  return (
    <>
      {hasTabs && <SectionTabsSkeleton />}
      <Page />
    </>
  );
};
