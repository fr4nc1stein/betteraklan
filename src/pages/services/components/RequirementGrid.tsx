import { FileTextIcon } from 'lucide-react';

import { Requirement } from '@/types/citizens-charter';

import { DetailCard } from './DetailCard';
import { RequirementCard } from './RequirementCard';

interface RequirementGridProps {
  requirements: Requirement[];
  showCount?: boolean;
}

export function RequirementGrid({
  requirements,
  showCount = true,
}: RequirementGridProps) {
  if (!requirements || requirements.length === 0) {
    return null;
  }

  return (
    <DetailCard
      title='What you need'
      icon={FileTextIcon}
      action={
        showCount && (
          <span className='text-[13px] font-semibold text-ba-faint'>
            {requirements.length}{' '}
            {requirements.length === 1 ? 'document' : 'documents'}
          </span>
        )
      }
    >
      <ul className='grid grid-cols-1 gap-3 md:grid-cols-2'>
        {requirements.map((req, idx) => (
          <li key={idx}>
            <RequirementCard requirement={req} />
          </li>
        ))}
      </ul>
    </DetailCard>
  );
}
