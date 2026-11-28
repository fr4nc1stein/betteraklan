import { FC } from 'react';

import { config } from '@/lib/lguConfig';
import { cn } from '@/lib/utils';

/**
 * Placeholder for data we don't have yet: "Not listed yet · add it", where
 * "add it" opens a new GitHub issue. Use instead of 0, "—" or a blank.
 */
export const NotListed: FC<{
  label?: string;
  /** Pre-fills the new GitHub issue, e.g. "Add phone number for Lezo" */
  issueTitle?: string;
  className?: string;
}> = ({ label = 'Not listed yet', issueTitle, className }) => (
  <span className={cn('text-ba-faint', className)}>
    {label} ·{' '}
    <a
      href={`${config.portal.githubUrl}/issues/new${
        issueTitle ? `?title=${encodeURIComponent(issueTitle)}` : ''
      }`}
      target='_blank'
      rel='noreferrer'
      className='font-semibold text-ba-blue hover:underline'
    >
      add it
    </a>
  </span>
);
