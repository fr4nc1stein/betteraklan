import { Outlet } from 'react-router-dom';

/**
 * Airports live under Tourism › Getting here, so the Tourism layout already
 * provides the section tabs. This layout just renders the child route.
 */
export default function AirportsPageLayout() {
  return <Outlet />;
}
