import { Suspense } from 'react';

import { Outlet } from 'react-router-dom';

import { GovernmentTabs, RouteFallback } from '@/components/site';

/**
 * Every Government page shares the section tabs (Elected officials,
 * Departments, Municipalities); each page renders its own PageHead.
 */
export default function GovernmentRootLayout() {
  return (
    <main className='grow bg-white'>
      <GovernmentTabs />
      <Suspense fallback={<RouteFallback inSection />}>
        <Outlet />
      </Suspense>
    </main>
  );
}
