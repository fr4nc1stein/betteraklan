import { Outlet } from 'react-router-dom';

/**
 * Municipalities directory and town pages. Full width: the Government section tabs come from the parent layout
 * and each page renders its own PageHead.
 */
export default function MunicipalitiesLayout() {
  return <Outlet />;
}
