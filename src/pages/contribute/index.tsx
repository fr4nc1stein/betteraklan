import { ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

import { PageHead, buttonPrimary } from '@/components/site';
import { config } from '@/lib/lguConfig';

const GITHUB_ISSUE_URL = `${config.portal.githubUrl}/issues/new?template=contribution.yml`;

export default function ContributePage() {
  return (
    <main className='grow bg-white'>
      <PageHead
        breadcrumbs={[{ label: 'Contribute' }]}
        title='Contribute to BetterAklan'
        description='Help us keep the service directory accurate and up-to-date.'
      />
      <div className='ba-container pb-16'>
        <div className='grid grid-cols-1 gap-8 md:grid-cols-2'>
          <div className='space-y-6'>
            <div className='space-y-3'>
              <h3 className='text-lg font-extrabold text-ba-ink'>
                How it works
              </h3>
              <ol className='text-ba-body space-y-3 text-sm leading-relaxed'>
                <li className='flex gap-3'>
                  <span className='bg-ba-blue text-white flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold'>
                    1
                  </span>
                  <span>
                    Click the button below to open a contribution form on
                    GitHub. You&apos;ll need a free GitHub account.
                  </span>
                </li>
                <li className='flex gap-3'>
                  <span className='bg-ba-blue text-white flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold'>
                    2
                  </span>
                  <span>
                    Fill in the service name, steps, requirements, and an
                    official source link.
                  </span>
                </li>
                <li className='flex gap-3'>
                  <span className='bg-ba-blue text-white flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold'>
                    3
                  </span>
                  <span>
                    Our team reviews your submission and adds it to the
                    directory.
                  </span>
                </li>
              </ol>
            </div>

            <a
              href={GITHUB_ISSUE_URL}
              target='_blank'
              rel='noopener noreferrer'
              className={`${buttonPrimary} min-h-[48px]`}
            >
              Open Contribution Form <ExternalLink className='h-4 w-4' />
            </a>

            <div className='flex gap-4 rounded-2xl border border-ba-line bg-ba-surface p-5'>
              <p className='text-ba-body text-xs leading-relaxed'>
                <strong>Why GitHub?</strong> Using GitHub ensures all
                contributions are attributed to real accounts, helps prevent
                spam, and lets us track the review process transparently.
              </p>
            </div>
          </div>

          <aside className='space-y-6'>
            <div className='space-y-3'>
              <h3 className='text-lg font-extrabold text-ba-ink'>
                What you can contribute
              </h3>
              <ul className='text-ba-body space-y-2 text-sm'>
                <li className='flex gap-2'>
                  <span className='text-ba-green'>&#10003;</span>
                  New services not yet in the directory
                </li>
                <li className='flex gap-2'>
                  <span className='text-ba-green'>&#10003;</span>
                  Corrections to outdated information
                </li>
                <li className='flex gap-2'>
                  <span className='text-ba-green'>&#10003;</span>
                  Updated steps or requirements
                </li>
                <li className='flex gap-2'>
                  <span className='text-ba-green'>&#10003;</span>
                  New office or department listings
                </li>
              </ul>
            </div>

            <div className='flex gap-4 rounded-2xl border border-ba-red-line bg-ba-red-weak p-5'>
              <p className='text-xs leading-relaxed text-ba-ink'>
                <strong>Note:</strong> All submissions are reviewed manually.
                Provide an official source link to avoid rejection.
              </p>
            </div>

            <Link
              to='/services'
              className='flex items-center gap-1 text-sm font-bold text-ba-blue hover:underline'
            >
              &larr; Back to Services
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
