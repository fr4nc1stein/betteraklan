import { Outlet } from 'react-router-dom';

import { GovernmentTabs } from '@/components/site';

/**
 * Every Government page shares the section tabs (Elected officials,
 * Departments, Municipalities); each page renders its own PageHead.
 */
export default function GovernmentRootLayout() {
  return (
    <main className='grow bg-white'>
      <GovernmentTabs />
      <Outlet />
    </main>
  );
}
