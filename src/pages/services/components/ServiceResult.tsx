import { FC, ReactNode } from 'react';

import { Link } from 'react-router-dom';

import {
  BookOpenIcon,
  BuildingIcon,
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  GlobeIcon,
  LucideIcon,
  UsersIcon,
} from 'lucide-react';

import { IconTile } from '@/components/site';
import { cn } from '@/lib/utils';

import {
  MODE_LABELS,
  ServiceEntry,
  ServiceMode,
  timeLimitLabel,
} from '../serviceModel';

/* -------------------------------------------------------------------------- */
/* Tags (Figma: Time tag, Mode tag, Trust tag)                                */
/* -------------------------------------------------------------------------- */

const Tag: FC<{
  icon: LucideIcon;
  tone?: 'neutral' | 'blue' | 'amber';
  children: ReactNode;
}> = ({ icon: Icon, tone = 'neutral', children }) => (
  <span
    className={cn(
      'inline-flex items-center gap-[5px] rounded-full px-[9px] py-1 text-[12px] leading-4 font-semibold whitespace-nowrap',
      tone === 'blue'
        ? 'bg-ba-blue-weak text-ba-blue'
        : tone === 'amber'
          ? 'bg-[#fffaeb] text-[#b54708]'
          : 'bg-ba-surface text-ba-body'
    )}
  >
    <Icon className='size-[13px] shrink-0' aria-hidden='true' />
    {children}
  </span>
);

export const TimeTag: FC<{
  classification: ServiceEntry['classification'];
}> = ({ classification }) => {
  const label = timeLimitLabel(classification);
  return label ? <Tag icon={ClockIcon}>{label}</Tag> : null;
};

const MODE_ICONS: Record<ServiceMode, LucideIcon> = {
  online: GlobeIcon,
  'walk-in': BuildingIcon,
  both: GlobeIcon,
  information: BookOpenIcon,
};

export const ModeTag: FC<{ mode: ServiceMode }> = ({ mode }) => (
  <Tag icon={MODE_ICONS[mode]}>{MODE_LABELS[mode]}</Tag>
);

/** The ONE trust badge: official charter (blue) or community-added (amber). */
export const TrustTag: FC<{ official: boolean }> = ({ official }) =>
  official ? (
    <Tag icon={CheckIcon} tone='blue'>
      Official citizen’s charter
    </Tag>
  ) : (
    <Tag icon={UsersIcon} tone='amber'>
      Community-added · not verified yet
    </Tag>
  );

export const ServiceTags: FC<{ entry: ServiceEntry; className?: string }> = ({
  entry,
  className,
}) => (
  <div className={cn('flex flex-wrap items-center gap-2', className)}>
    {!entry.audience && <TimeTag classification={entry.classification} />}
    {entry.mode && <ModeTag mode={entry.mode} />}
    {entry.audience && (
      <Tag icon={UsersIcon}>
        {
          {
            external: 'Public service',
            internal: 'Internal service',
            mixed: 'Public and internal',
          }[entry.audience]
        }
      </Tag>
    )}
    <TrustTag official={entry.official} />
  </div>
);

/* -------------------------------------------------------------------------- */
/* Service result row (Figma 64:3711)                                         */
/* -------------------------------------------------------------------------- */

interface ServiceResultProps {
  entry: ServiceEntry;
  className?: string;
}

/** One service in a list: icon, name, office · category, three tags. */
export const ServiceResult: FC<ServiceResultProps> = ({ entry, className }) => {
  const meta = [entry.office, entry.category.label].filter(Boolean).join(' · ');
  const merged = entry.listings.length;

  return (
    <Link
      to={`/services/${entry.slug}`}
      data-testid='service-card'
      data-service-slug={entry.slug}
      className={cn(
        'group flex items-center gap-3.5 rounded-2xl border border-ba-line bg-white px-4 py-4 transition-[border-color,box-shadow] hover:border-ba-blue-line hover:shadow-[0_6px_16px_rgba(10,23,51,0.06)] focus-visible:ring-2 focus-visible:ring-ba-blue focus-visible:outline-none md:gap-4 md:px-5 md:py-[18px]',
        className
      )}
    >
      <IconTile icon={entry.category.icon} className='hidden sm:flex' />
      <div className='flex min-w-0 flex-1 flex-col gap-1.5'>
        <h3 className='text-[16px] leading-[22px] font-bold text-ba-ink [overflow-wrap:anywhere] group-hover:text-ba-blue md:text-[17px]'>
          {entry.title}
        </h3>
        {(meta || merged > 1) && (
          <p className='text-[14px] leading-5 text-ba-muted'>
            {meta}
            {merged > 1 && (
              <span className='whitespace-nowrap'>
                {meta && <span aria-hidden='true'> · </span>}
                {merged} listings merged
              </span>
            )}
          </p>
        )}
        <ServiceTags entry={entry} className='pt-1' />
      </div>
      <ChevronRightIcon
        className='size-5 shrink-0 text-ba-faint transition-transform group-hover:translate-x-0.5 group-hover:text-ba-blue'
        aria-hidden='true'
      />
    </Link>
  );
};
