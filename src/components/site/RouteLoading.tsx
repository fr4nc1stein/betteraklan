import { FC, useEffect, useState, useSyncExternalStore } from 'react';

import { useLocation } from 'react-router-dom';

import { cn } from '@/lib/utils';

import { RouteSkeleton } from './Skeleton';

/* -------------------------------------------------------------------------- */
/* A tiny store: how many route fallbacks are on screen right now             */
/* -------------------------------------------------------------------------- */

let pending = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(l => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const isLoading = () => pending > 0;

/* -------------------------------------------------------------------------- */
/* Top progress bar                                                           */
/* -------------------------------------------------------------------------- */

type Phase = 'idle' | 'loading' | 'finishing';

/**
 * Thin bar across the top of the window, in the brand's sun-to-sea colours,
 * while a page's code is loading. Mount once (App). Waits 120ms before
 * showing so cached pages don't flash it.
 */
export const RouteProgressBar: FC = () => {
  const loading = useSyncExternalStore(subscribe, isLoading, () => false);
  const [phase, setPhase] = useState<Phase>('idle');

  useEffect(() => {
    if (loading) {
      const t = setTimeout(() => setPhase('loading'), 120);
      return () => clearTimeout(t);
    }
    setPhase(p => (p === 'loading' ? 'finishing' : 'idle'));
    const t = setTimeout(() => setPhase('idle'), 450);
    return () => clearTimeout(t);
  }, [loading]);

  if (phase === 'idle') return null;

  return (
    <div
      className='pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]'
      aria-hidden='true'
    >
      <div
        className={cn(
          'h-full origin-left bg-gradient-to-r from-ba-gold via-[#f59e0b] to-ba-blue shadow-[0_0_8px_rgba(11,92,219,0.45)]',
          phase === 'loading' &&
            'animate-route-progress motion-reduce:scale-x-[0.6] motion-reduce:animate-none',
          phase === 'finishing' &&
            'scale-x-100 opacity-0 transition-[transform,opacity] delay-150 duration-300'
        )}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Suspense fallback                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Shown while a page's code loads: a skeleton shaped like that page, plus
 * the top progress bar. Use as the fallback of every route <Suspense>; pass
 * `inSection` inside section layouts so their tabs aren't drawn twice.
 *
 * `data-page-loader` matters: the build-time pre-renderer and the start-up
 * swap in main.tsx wait until no element carries it.
 */
export const RouteFallback: FC<{ inSection?: boolean }> = ({ inSection }) => {
  const { pathname } = useLocation();

  useEffect(() => {
    pending += 1;
    emit();
    return () => {
      pending -= 1;
      emit();
    };
  }, []);

  return (
    <div data-page-loader aria-busy='true' className='grow'>
      <span role='status' className='sr-only'>
        Loading page…
      </span>
      <RouteSkeleton pathname={pathname} inSection={inSection} />
    </div>
  );
};
