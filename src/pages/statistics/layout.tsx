import { Outlet } from 'react-router-dom';

/**
 * Statistics section. Each page renders its own page head (breadcrumbs,
 * title, topic chips) so the title can say what the page is about.
 */
export default function StatisticsLayout() {
  return (
    <main className='min-h-screen grow bg-white pb-12 md:pb-16'>
      <Outlet />
    </main>
  );
}
