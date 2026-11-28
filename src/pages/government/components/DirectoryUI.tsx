import { FC, ReactNode } from 'react';

import { LucideIcon, SearchIcon } from 'lucide-react';

import { buttonSecondary } from '@/components/site';

import { cn } from '@/lib/utils';

import { avatarColor, initials, suggestUrl } from '../lib/directory';

/** Round initials avatar (Figma: 64px for leaders, 36px in member lists). */
export const Avatar: FC<{
  name: string;
  /** Position in the list; picks the colour */
  index: number;
  size?: 'lg' | 'md' | 'sm';
  className?: string;
}> = ({ name, index, size = 'sm', className }) => (
  <span
    className={cn(
      'flex shrink-0 items-center justify-center rounded-full font-bold text-white',
      size === 'lg' &&
        'size-12 text-[17px] md:size-16 md:text-[23px] md:leading-none',
      size === 'md' && 'size-12 text-[17px]',
      size === 'sm' && 'size-9 text-[13px]',
      className
    )}
    style={{ backgroundColor: avatarColor(index) }}
    aria-hidden='true'
  >
    {initials(name)}
  </span>
);

/** Grey "Source: …" line at the end of a page. */
export const SourceLine: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
}) => (
  <p className={cn('text-[13px] leading-5 text-ba-faint', className)}>
    {children}
  </p>
);

/** "tell us" style link to open a GitHub issue. */
export const SuggestLink: FC<{ title: string; children: ReactNode }> = ({
  title,
  children,
}) => (
  <a
    href={suggestUrl(title)}
    target='_blank'
    rel='noreferrer'
    className='font-medium text-ba-muted underline underline-offset-2 hover:text-ba-blue'
  >
    {children}
  </a>
);

/** Search field (Figma: "Search field", 12px radius, 18px icon). */
export const SearchField: FC<{
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  className?: string;
}> = ({ value, onChange, placeholder, label, className }) => (
  <label className={cn('relative flex items-center', className)}>
    <span className='sr-only'>{label}</span>
    <SearchIcon
      className='pointer-events-none absolute left-4 size-[18px] text-ba-faint'
      aria-hidden='true'
    />
    <input
      type='search'
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className='w-full rounded-xl border border-ba-line bg-white py-3 pr-4 pl-11 text-[15px] text-ba-ink transition-colors outline-none placeholder:text-ba-faint focus:border-ba-blue focus:ring-2 focus:ring-ba-blue/15'
    />
  </label>
);

/** Dashed "not listed yet" card with a call to help (Figma: committees empty state). */
export const HelpWanted: FC<{
  icon: LucideIcon;
  title: ReactNode;
  text: ReactNode;
  action: string;
  issueTitle: string;
  className?: string;
}> = ({ icon: Icon, title, text, action, issueTitle, className }) => (
  <div
    className={cn(
      'flex flex-col items-start gap-4 rounded-[18px] border border-dashed border-[#d0d5dd] p-5 sm:flex-row sm:items-center md:p-[22px]',
      className
    )}
  >
    <span
      className='flex size-12 shrink-0 items-center justify-center rounded-xl bg-ba-surface text-ba-muted'
      aria-hidden='true'
    >
      <Icon className='size-[22px]' />
    </span>
    <div className='flex min-w-0 flex-1 flex-col gap-1'>
      <p className='text-base font-bold text-ba-ink'>{title}</p>
      <p className='text-sm text-ba-muted'>{text}</p>
    </div>
    <a
      href={suggestUrl(issueTitle)}
      target='_blank'
      rel='noreferrer'
      className={cn(buttonSecondary, 'px-3.5 py-2.5')}
    >
      {action}
    </a>
  </div>
);

/** Label / value row used in contact cards on detail pages. */
export const InfoRow: FC<{
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}> = ({ icon: Icon, label, children }) => (
  <div className='flex items-start gap-3 border-t border-ba-line py-3.5 first:border-t-0'>
    <span
      className='mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-ba-blue-weak text-ba-blue'
      aria-hidden='true'
    >
      <Icon className='size-4' />
    </span>
    <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
      <span className='text-[11px] font-bold tracking-[0.66px] text-ba-faint uppercase'>
        {label}
      </span>
      <div className='text-[15px] break-words text-ba-ink'>{children}</div>
    </div>
  </div>
);
