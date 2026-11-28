import { FC, ReactNode } from 'react';

import {
  AlertTriangleIcon,
  ExternalLinkIcon,
  FlagIcon,
  InfoIcon,
  SearchIcon,
} from 'lucide-react';

import { PageHead, buttonPrimary, buttonSecondary } from '@/components/site';
import { TopicChips } from '@/components/data-display/DataBlocks';

import { config } from '@/lib/lguConfig';
import { cn } from '@/lib/utils';

import { REPORT_ISSUE_URL, dataSources, transparencyTopics } from './links';

interface TransparencyHeadProps {
  /** Trail after "Transparency"; omit on the overview page */
  crumbs?: { label: string; href?: string }[];
  title: ReactNode;
  description: ReactNode;
  actions?: ReactNode;
  /** Show the section chips (sub-pages) */
  topics?: boolean;
  children?: ReactNode;
}

/** Page head for every Transparency page: crumbs, title, one sentence. */
export const TransparencyHead: FC<TransparencyHeadProps> = ({
  crumbs,
  title,
  description,
  actions,
  topics = true,
  children,
}) => (
  <PageHead
    breadcrumbs={[
      crumbs?.length
        ? { label: 'Transparency', href: '/transparency' }
        : { label: 'Transparency' },
      ...(crumbs ?? []),
    ]}
    title={title}
    description={description}
    actions={actions}
    className='md:pb-6'
  >
    {(topics || children) && (
      <div className='flex flex-col gap-4'>
        {children}
        {topics && (
          <TopicChips
            label='Transparency sections'
            items={transparencyTopics}
          />
        )}
      </div>
    )}
  </PageHead>
);

/** Figma: "Volunteer notice" — one plain-language note, amber. */
export const VolunteerNotice: FC<{ className?: string }> = ({ className }) => (
  <div
    role='note'
    className={cn(
      'flex items-start gap-3 rounded-xl border border-[#fedf89] bg-[#fffaeb] px-4 py-3.5 md:items-center',
      className
    )}
  >
    <InfoIcon
      className='mt-0.5 size-[18px] shrink-0 text-[#b54708] md:mt-0'
      aria-hidden='true'
    />
    <p className='min-w-0 flex-1 text-[14px] leading-5 font-medium text-[#7a2e0e]'>
      {config.portal.name} is a volunteer project, not an official government
      site. We copy public records so they are easier to read, and link the
      official source on every page. The official record is on{' '}
      <a
        href={config.lgu.officialWebsite}
        target='_blank'
        rel='noreferrer'
        className='font-semibold underline underline-offset-2 hover:no-underline'
      >
        {config.lgu.officialWebsite.replace(/^https?:\/\//, '')}
      </a>
      .
    </p>
  </div>
);

/** Figma: "Report an issue" — blue-weak band with a primary button. */
export const ReportIssue: FC<{
  title?: string;
  text?: string;
  className?: string;
}> = ({
  title = 'Spotted a missing project or a wrong number?',
  text = 'Our data depends on volunteers. Tell us what you found and where, and we will check it against the source.',
  className,
}) => (
  <section
    aria-label='Report an issue'
    className={cn(
      'flex flex-col gap-4 rounded-[18px] bg-ba-blue-weak p-5 md:flex-row md:items-center md:gap-5 md:px-7 md:py-7',
      className
    )}
  >
    <span
      className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-ba-blue md:size-[52px]'
      aria-hidden='true'
    >
      <AlertTriangleIcon className='size-[22px] md:size-6' />
    </span>
    <div className='flex min-w-0 flex-1 flex-col gap-1'>
      <h2 className='text-[17px] font-bold text-ba-ink md:text-[18px]'>
        {title}
      </h2>
      <p className='text-[14px] leading-[21px] text-ba-muted md:text-[15px]'>
        {text}
      </p>
    </div>
    <a
      href={REPORT_ISSUE_URL}
      target='_blank'
      rel='noreferrer'
      className={cn(buttonPrimary, 'self-start md:self-auto')}
    >
      <FlagIcon className='size-[18px]' aria-hidden='true' />
      Report an issue
    </a>
  </section>
);

/** Figma: "Data sources" — a row of external links. */
export const DataSources: FC<{
  items?: { label: string; href: string }[];
  className?: string;
}> = ({ items = dataSources, className }) => (
  <section aria-labelledby='data-sources' className={className}>
    <h2 id='data-sources' className='text-[16px] font-bold text-ba-ink'>
      Data sources
    </h2>
    <ul className='mt-2.5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-x-6'>
      {items.map(s => (
        <li key={s.href}>
          <a
            href={s.href}
            target='_blank'
            rel='noreferrer'
            className='inline-flex items-center gap-1.5 text-[15px] font-semibold text-ba-blue hover:underline'
          >
            {s.label}
            <ExternalLinkIcon className='size-4' aria-hidden='true' />
            <span className='sr-only'>(opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  </section>
);

/* -------------------------------------------------------------------------- */
/* List helpers: search, status pill, "load more"                              */
/* -------------------------------------------------------------------------- */

/** Search box used above lists (rounded 10px, search icon). */
export const SearchField: FC<{
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  className?: string;
}> = ({ value, onChange, placeholder, label, className }) => (
  <label className={cn('relative block', className)}>
    <span className='sr-only'>{label}</span>
    <SearchIcon
      className='pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-ba-faint'
      aria-hidden='true'
    />
    <input
      type='search'
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className='h-11 w-full rounded-[10px] border border-ba-line bg-white pr-3 pl-10 text-[15px] text-ba-ink placeholder:text-ba-faint focus:border-ba-blue focus:ring-2 focus:ring-ba-blue/20 focus:outline-none'
    />
  </label>
);

type PillTone = 'green' | 'blue' | 'amber' | 'red' | 'grey';

const PILL_TONES: Record<PillTone, string> = {
  green: 'bg-[#ecfdf3] text-[#067647]',
  blue: 'bg-ba-blue-weak text-ba-blue',
  amber: 'bg-[#fffaeb] text-[#b54708]',
  red: 'bg-ba-red-weak text-ba-red',
  grey: 'bg-ba-surface text-ba-muted',
};

/** Small rounded status label. */
export const StatusPill: FC<{ tone: PillTone; children: ReactNode }> = ({
  tone,
  children,
}) => (
  <span
    className={cn(
      'inline-flex max-w-full items-center rounded-full px-2.5 py-0.5 text-[12px] font-semibold whitespace-nowrap',
      PILL_TONES[tone]
    )}
  >
    <span className='truncate'>{children}</span>
  </span>
);

/** "Showing 20 of 312 · Load more" footer for long lists. */
export const LoadMore: FC<{
  shown: number;
  total: number;
  noun: string;
  onMore: () => void;
  loading?: boolean;
}> = ({ shown, total, noun, onMore, loading }) => (
  <div className='flex flex-col items-center gap-3 border-t border-ba-line px-4 py-4 sm:flex-row sm:justify-between md:px-6'>
    <p className='text-[13px] text-ba-muted'>
      Showing {Math.min(shown, total).toLocaleString()} of{' '}
      {total.toLocaleString()} {noun}
    </p>
    {shown < total && (
      <button
        type='button'
        onClick={onMore}
        disabled={loading}
        className={cn(buttonSecondary, 'disabled:opacity-60')}
      >
        {loading ? 'Loading…' : 'Load more'}
      </button>
    )}
  </div>
);
