import { Outlet } from 'react-router-dom';

import { TourismTabs } from '@/components/site';

/**
 * Every Tourism page (overview, town pages, where to stay, getting here)
 * shares the "Visit Aklan" second-level menu under the site header.
 */
export default function TourismPageLayout() {
  return (
    <main className='grow bg-white'>
      <TourismTabs />
      <Outlet />
    </main>
  );
}
