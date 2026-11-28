import { Outlet } from 'react-router-dom';

/**
 * Shell for /services and /services/:service. Each page renders its own
 * PageHead; the list keeps its search and filters in the URL
 * (?search=…&category=…&mode=…&source=…&sort=…), so header and footer links
 * like /services?category=health-wellness keep working.
 */
export default function ServicesLayout() {
  return (
    <main className='grow bg-white'>
      <Outlet />
    </main>
  );
}
