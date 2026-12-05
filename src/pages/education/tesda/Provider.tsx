import { Link, useLocation } from 'react-router-dom';
import {
  ArrowLeftIcon,
  ExternalLinkIcon,
  MapPinIcon,
  PhoneIcon,
} from 'lucide-react';
import { Panel } from '@/components/data-display/DataBlocks';
import { SEO } from '@/components/layout/SEO';
import { buttonSecondary, PageHead } from '@/components/site';
import { finder, isMobileTraining, providers, verifyUrl } from './training';
import { RegistryNote } from './RegistryNote';

/** Keep numbers tied to the exact address and courses printed alongside them. */
export function Provider({
  slug,
}: {
  /** Provider name slug from the route. */
  slug: string;
}) {
  const { search } = useLocation();
  const provider = providers.find(p => p.slug === slug);
  const title = provider?.name ?? 'Training provider not found';
  const back = finder + search;
  return (
    <>
      <SEO title={title} noIndex={!provider} />
      <PageHead
        title={title}
        breadcrumbs={[
          { label: 'TESDA training', href: back },
          { label: 'Provider' },
        ]}
        description={
          provider
            ? 'Contact the provider to check the schedule, venue, fees and enrollment requirements.'
            : 'This provider is not in the current TESDA directory snapshot.'
        }
      >
        <Link to={back} className={buttonSecondary}>
          <ArrowLeftIcon size={16} aria-hidden />
          Back to results
        </Link>
      </PageHead>
      {provider && (
        <div className='ba-container flex flex-col gap-5 pb-12'>
          <RegistryNote />
          {provider.listings.map(({ address, phone, courses }, i) => (
            <Panel
              key={i}
              title={
                <span className='flex items-start gap-2'>
                  <MapPinIcon aria-hidden className='mt-0.5 size-5 shrink-0' />
                  {address}
                </span>
              }
              action={
                <a
                  href={verifyUrl(provider.name)}
                  className='inline-flex items-center gap-1 text-sm font-semibold text-ba-blue hover:underline'
                >
                  Verify with TESDA <ExternalLinkIcon size={15} aria-hidden />
                </a>
              }
            >
              <p className='flex items-center gap-2 text-sm text-ba-body [overflow-wrap:anywhere]'>
                <PhoneIcon size={16} className='shrink-0' aria-hidden />
                {phone || 'No phone listed'}
              </p>
              <ul className='grid gap-2 md:grid-cols-2'>
                {courses.map(course => (
                  <li
                    key={course}
                    className='rounded-xl bg-ba-surface p-3 text-sm font-medium text-ba-ink'
                  >
                    {course}
                    {isMobileTraining(course) && (
                      <span className='ml-2 text-ba-blue'>Mobile training</span>
                    )}
                  </li>
                ))}
              </ul>
            </Panel>
          ))}
        </div>
      )}
    </>
  );
}
