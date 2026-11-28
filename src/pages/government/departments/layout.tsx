import { Outlet } from 'react-router-dom';

/**
 * Provincial departments directory and office pages. Full width: the Government section tabs come from the parent layout
 * and each page renders its own PageHead.
 */
export default function DepartmentsLayout() {
  return <Outlet />;
}
