import { Link } from 'react-router-dom';

import { ArrowRightIcon, FileTextIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

import { Requirement } from '@/types/citizens-charter';

interface RequirementCardProps {
  requirement: Requirement;
}

export function RequirementCard({ requirement }: RequirementCardProps) {
  const {
    requirement: title,
    where_to_secure,
    copies,
    serviceSlug,
  } = requirement;

  const body = (
    <>
      <span
        className='flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-ba-blue-weak text-ba-blue'
        aria-hidden='true'
      >
        <FileTextIcon className='size-[18px]' />
      </span>
      <span className='flex min-w-0 flex-1 flex-col gap-1'>
        <span className='text-[15px] leading-5 font-semibold text-ba-ink'>
          {title}
        </span>
        {where_to_secure && (
          <span className='text-[13px] leading-[18px] text-ba-muted'>
            Where to get it: {where_to_secure}
          </span>
        )}
        {copies && (
          <span className='text-[13px] font-medium text-ba-body'>{copies}</span>
        )}
        {serviceSlug && (
          <span className='mt-0.5 inline-flex items-center gap-1 text-[13px] font-semibold text-ba-blue'>
            How to get this <ArrowRightIcon className='size-3.5' />
          </span>
        )}
      </span>
    </>
  );

  const cls = cn(
    'flex h-full items-start gap-3 rounded-xl border border-ba-line bg-white p-4',
    serviceSlug &&
      'transition-colors hover:border-ba-blue-line hover:bg-ba-surface'
  );

  return serviceSlug ? (
    <Link
      to={`/services/${serviceSlug}`}
      className={cls}
      data-testid='requirement-card'
    >
      {body}
    </Link>
  ) : (
    <div className={cls} data-testid='requirement-card'>
      {body}
    </div>
  );
}
