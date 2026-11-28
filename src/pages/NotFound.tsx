import { Link } from 'react-router-dom';

import { HomeIcon, SearchIcon } from 'lucide-react';

import { SEO } from '@/components/layout/SEO';
import { buttonPrimary, buttonSecondary } from '@/components/site';

export default function NotFound() {
  return (
    <main className='grow bg-white'>
      <SEO
        title='Page Not Found!'
        description='You might be lost, like some of our government (ghost) services..'
        keywords={['Not Found', '404', 'Page Not Found']}
        noIndex
      />

      <div className='ba-container py-16 text-center md:py-24'>
        <p className='text-6xl font-extrabold tracking-tight text-ba-blue md:text-8xl'>
          404
        </p>
        <h1 className='mt-4 text-[32px] leading-[38px] font-extrabold text-ba-ink md:text-[44px] md:leading-[50px]'>
          Lost in the digital bureaucracy?
        </h1>
        <p className='mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-ba-muted'>
          Relax, even the best systems have their maze-like moments. This page
          seems to have gotten stuck in processing, probably waiting for
          approval from three (or more) different departments.
        </p>
        <div className='mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row'>
          <Link to='/' className={buttonPrimary}>
            <HomeIcon className='size-4' />
            Home
          </Link>
          <Link to='/services' className={buttonSecondary}>
            Services
          </Link>
          <Link to='/search' className={buttonSecondary}>
            <SearchIcon className='size-4' />
            Search
          </Link>
        </div>
      </div>
    </main>
  );
}
