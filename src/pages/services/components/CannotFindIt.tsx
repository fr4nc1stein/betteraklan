import { FC, ReactNode } from 'react';

import { Link } from 'react-router-dom';

import { InfoIcon } from 'lucide-react';

import { buttonSecondary, IconTile } from '@/components/site';
import { cn } from '@/lib/utils';

import { suggestServiceUrl } from '../serviceModel';

interface CannotFindItProps {
  title?: ReactNode;
  children?: ReactNode;
  /** Pre-fills the GitHub issue title */
  query?: string;
  actionLabel?: string;
  className?: string;
}

/**
 * Blue help box at the end of service lists (Figma: "Cannot find it").
 * Asks for help instead of leaving the visitor with nothing.
 */
export const CannotFindIt: FC<CannotFindItProps> = ({
  title = 'Can’t find the service you need?',
  children,
  query,
  actionLabel = 'Suggest a service',
  className,
}) => (
  <div
    className={cn(
      'flex flex-col gap-4 rounded-2xl bg-ba-blue-weak p-5 sm:flex-row sm:items-center md:px-[22px] md:py-5',
      className
    )}
  >
    <div className='flex min-w-0 flex-1 items-start gap-4 sm:items-center'>
      <IconTile icon={InfoIcon} tone='white' />
      <div className='flex min-w-0 flex-col gap-[3px]'>
        <p className='text-[16px] font-bold text-ba-ink'>{title}</p>
        <p className='text-[14px] leading-5 text-ba-muted'>
          {children ?? (
            <>
              Tell us what is missing, or call the office directly from the{' '}
              <Link
                to='/government/departments'
                className='font-medium text-ba-blue hover:underline'
              >
                directory
              </Link>
              .
            </>
          )}
        </p>
      </div>
    </div>
    <a
      href={suggestServiceUrl(query)}
      target='_blank'
      rel='noreferrer'
      className={cn(buttonSecondary, 'self-start sm:self-auto')}
    >
      {actionLabel}
    </a>
  </div>
);
