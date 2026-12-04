import { Suspense } from 'react';

import { Outlet } from 'react-router-dom';

import { RouteFallback } from '@/components/site';

/**
 * Transparency section. Each page renders its own page head (breadcrumbs,
 * title, one sentence) and the section chips.
 */
export default function TransparencyLayout() {
  return (
    <main className='min-h-screen grow bg-white pb-12 md:pb-16'>
      <Suspense fallback={<RouteFallback inSection />}>
        <Outlet />
      </Suspense>
    </main>
  );
}
