import { Outlet } from 'react-router-dom';

/**
 * Transparency section. Each page renders its own page head (breadcrumbs,
 * title, one sentence) and the section chips.
 */
export default function TransparencyLayout() {
  return (
    <div className='min-h-screen bg-white pb-12 md:pb-16'>
      <Outlet />
    </div>
  );
}
