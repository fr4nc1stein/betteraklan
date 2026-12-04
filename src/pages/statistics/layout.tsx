import { Suspense } from 'react';

import { Outlet } from 'react-router-dom';

import { RouteFallback } from '@/components/site';

/**
 * Statistics section. Each page renders its own page head (breadcrumbs,
 * title, topic chips) so the title can say what the page is about.
 */
export default function StatisticsLayout() {
  return (
    <main className='min-h-screen grow bg-white pb-12 md:pb-16'>
      <Suspense fallback={<RouteFallback inSection />}>
        <Outlet />
      </Suspense>
    </main>
  );
}
