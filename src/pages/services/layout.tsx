import { Suspense } from 'react';

import { Outlet } from 'react-router-dom';

import { RouteFallback } from '@/components/site';

/**
 * Shell for /services and /services/:service. Each page renders its own
 * PageHead; the list keeps its search and filters in the URL
 * (?search=…&category=…&mode=…&source=…&sort=…), so header and footer links
 * like /services?category=health-wellness keep working.
 */
export default function ServicesLayout() {
  return (
    <main className='grow bg-white'>
      <Suspense fallback={<RouteFallback inSection />}>
        <Outlet />
      </Suspense>
    </main>
  );
}
