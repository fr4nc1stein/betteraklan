import { FC } from 'react';

import {
  GetInvolved,
  HistoryCulture,
  HomeHero,
  Leaders,
  OpenGovernment,
  ServicesOverview,
  TodayStrip,
  VisitAklan,
  YourTown,
  homePhotos,
} from '@/components/home';
import { PhotoCredits } from '@/components/site';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

import { config } from '@/lib/lguConfig';

/**
 * Home page v2 (Figma 71:4547 desktop, 73:4835 phone): search first, then
 * today's info, services, your town, Visit Aklan, open government, leaders,
 * history and the volunteer call-out. One responsive page; the phone layout
 * is the same page below 768px.
 */
const Home: FC = () => (
  <main className='grow bg-white'>
    <HomeHero />

    <ErrorBoundary name='Today in Aklan'>
      <TodayStrip />
    </ErrorBoundary>

    <ServicesOverview />
    <YourTown />

    {config.features.tourism && <VisitAklan />}

    <OpenGovernment />
    <Leaders />
    <HistoryCulture />
    <GetInvolved />

    <div className='ba-container pb-6'>
      <PhotoCredits photos={homePhotos} />
    </div>
  </main>
);

export default Home;
