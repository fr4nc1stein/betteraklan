import { Outlet } from 'react-router-dom';

/**
 * Transparency section. Each page renders its own page head (breadcrumbs,
 * title, one sentence) and the section chips.
 */
export default function TransparencyLayout() {
  return (
    <main className='min-h-screen grow bg-white pb-12 md:pb-16'>
      <Outlet />
    </main>
  );
}
