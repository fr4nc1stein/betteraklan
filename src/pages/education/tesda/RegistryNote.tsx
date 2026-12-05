import { SourceBox } from '@/components/data-display/DataBlocks';

import { checked, verifyUrl } from './training';

/** Registry scope and limitations shared by the finder and individual providers. */
export function RegistryNote() {
  return (
    <SourceBox>
      <a
        className='font-semibold text-ba-blue hover:underline'
        href={verifyUrl()}
      >
        TESDA registry
      </a>
      {' · '}Checked{' '}
      <time dateTime={checked}>
        {new Date(checked).toLocaleDateString('en-GB', {
          dateStyle: 'long',
          timeZone: 'UTC',
        })}
      </time>
      . Registration does not confirm enrollment, open slots or scholarships.
      Mobile Training Programs (MTP) may run at a different venue.
    </SourceBox>
  );
}
