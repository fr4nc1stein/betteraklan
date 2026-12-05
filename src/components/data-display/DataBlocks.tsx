/**
 * Data blocks for the redesigned Statistics and Transparency pages (Figma:
 * "Statistics – Population", "Transparency – Open government"). Pair with
 * the `ba-*` colour tokens in src/index.css.
 */
import { FC, ReactNode } from 'react';

import { NavLink, useLocation } from 'react-router-dom';

import { CheckIcon, ExternalLinkIcon } from 'lucide-react';

import { NotListed } from '@/components/site';

import {
  BAR_STRONG,
  BAR_WEAK,
  formatPercent,
  formatPesoWords,
} from './dataFormat';

import { cn } from '@/lib/utils';

/* -------------------------------------------------------------------------- */
/* Cards                                                                      */
/* -------------------------------------------------------------------------- */

interface StatTileProps {
  label: ReactNode;
  /** Leave undefined/null to show "Not listed yet · add it" */
  value?: ReactNode;
  /** What the number means, in one line */
  note?: ReactNode;
  /** For live data: still loading, or the source could not be reached */
  status?: 'loading' | 'unavailable';
  className?: string;
}

/** Figma: "Stat / …" — headline number with what it means. */
export const StatTile: FC<StatTileProps> = ({
  label,
  value,
  note,
  status,
  className,
}) => (
  <div
    className={cn(
      'flex flex-col gap-1.5 rounded-2xl border border-ba-line bg-white p-4 md:p-5',
      className
    )}
    aria-busy={status === 'loading' || undefined}
  >
    <p className='text-[13px] font-medium text-ba-muted md:text-[14px]'>
      {label}
    </p>
    {value !== undefined && value !== null ? (
      <p className='text-[26px] leading-tight font-extrabold tracking-[-0.4px] break-words text-ba-ink md:text-[34px] md:tracking-[-0.51px]'>
        {value}
      </p>
    ) : status === 'loading' ? (
      <span className='my-1.5 block h-7 w-2/3 animate-pulse rounded-md bg-ba-surface md:h-8' />
    ) : status === 'unavailable' ? (
      <p className='py-1.5 text-[15px] leading-6 text-ba-faint'>
        Can’t load right now
      </p>
    ) : (
      <p className='py-1.5 text-[15px] leading-6'>
        <NotListed />
      </p>
    )}
    {note && <p className='text-[13px] leading-[19px] text-ba-muted'>{note}</p>}
  </div>
);

interface PanelProps {
  title?: ReactNode;
  /** Right side of the head (switch, "View as table") */
  action?: ReactNode;
  /** Small grey line at the bottom (what the chart shows, source) */
  footnote?: ReactNode;
  children: ReactNode;
  className?: string;
  as?: 'section' | 'div';
  id?: string;
}

/** Figma: "Chart – …" — 18px card with a bold head. */
export const Panel: FC<PanelProps> = ({
  title,
  action,
  footnote,
  children,
  className,
  as: Tag = 'section',
  id,
}) => (
  <Tag
    id={id}
    className={cn(
      'flex min-w-0 flex-col gap-4 rounded-[18px] border border-ba-line bg-white p-4 md:p-6',
      className
    )}
  >
    {(title || action) && (
      <div className='flex flex-wrap items-center justify-between gap-3'>
        {title && (
          <h2 className='text-[16px] font-bold text-ba-ink md:text-[17px]'>
            {title}
          </h2>
        )}
        {action}
      </div>
    )}
    {children}
    {footnote && (
      <p className='text-[12px] leading-[18px] text-ba-muted md:text-[13px] md:leading-[19px]'>
        {footnote}
      </p>
    )}
  </Tag>
);

/** Figma: "Source" — grey box with a green check. */
export const SourceBox: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
}) => (
  <div
    className={cn(
      'flex items-start gap-3 rounded-[14px] bg-ba-surface px-4 py-3.5 md:items-center md:px-5 md:py-4',
      className
    )}
  >
    <CheckIcon
      className='mt-0.5 size-[18px] shrink-0 text-ba-green md:mt-0'
      aria-hidden='true'
    />
    <p className='min-w-0 flex-1 text-[13px] leading-5 text-ba-muted md:text-[14px] md:leading-[21px]'>
      {children}
    </p>
  </div>
);

/* -------------------------------------------------------------------------- */
/* Controls                                                                   */
/* -------------------------------------------------------------------------- */

interface SegmentedSwitchProps<T extends string | number> {
  label: string;
  options: { value: T; label: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

/** Figma: "Switch" — grey track, white raised option. */
export function SegmentedSwitch<T extends string | number>({
  label,
  options,
  value,
  onChange,
  className,
}: SegmentedSwitchProps<T>) {
  return (
    <div
      role='group'
      aria-label={label}
      className={cn(
        'inline-flex max-w-full gap-1 overflow-x-auto rounded-xl bg-ba-surface p-1',
        className
      )}
    >
      {options.map(o => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            type='button'
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'rounded-[9px] px-3 py-1.5 text-[13px] font-semibold whitespace-nowrap transition-colors md:px-3.5 md:py-2 md:text-[14px]',
              active
                ? 'bg-white text-ba-ink shadow-[0_1px_1.5px_rgba(10,23,51,0.08)]'
                : 'text-ba-muted hover:text-ba-ink'
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export interface TopicLink {
  label: string;
  href: string;
  /** Match only the exact path (for index routes) */
  end?: boolean;
  /** Extra paths that also count as this topic */
  alsoActive?: string[];
}

/** Figma: "Topics" — ink pill for the current topic, outlined for others. */
export const TopicChips: FC<{
  label: string;
  items: TopicLink[];
  className?: string;
}> = ({ label, items, className }) => {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/$/, '');
  const base =
    'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[14px] font-semibold whitespace-nowrap transition-colors';
  const idle = 'border-ba-line bg-white text-ba-body hover:border-ba-blue-line';
  return (
    <nav aria-label={label} className={className}>
      <ul className='relative -mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden'>
        {items.map(item => (
          <li key={item.href} className='shrink-0'>
            {/^https?:\/\//.test(item.href) ? (
              <a
                href={item.href}
                target='_blank'
                rel='noreferrer'
                className={cn(base, idle)}
              >
                {item.label}
                <ExternalLinkIcon
                  className='size-3.5 text-ba-faint'
                  aria-hidden='true'
                />
                <span className='sr-only'>(opens in a new tab)</span>
              </a>
            ) : (
              <NavLink
                to={item.href}
                end={item.end}
                className={({ isActive }) => {
                  const active =
                    isActive || (item.alsoActive ?? []).some(p => path === p);
                  return cn(
                    base,
                    active ? 'border-ba-ink bg-ba-ink text-white' : idle
                  );
                }}
              >
                {item.label}
              </NavLink>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
};

/* -------------------------------------------------------------------------- */
/* Breakdown: stacked bar + labelled rows                                      */
/* -------------------------------------------------------------------------- */

export interface BreakdownItem {
  label: string;
  value: number;
  /** Optional plain-language hint under the label */
  hint?: string;
  color?: string;
}

const BREAKDOWN_COLORS = [
  BAR_STRONG,
  BAR_WEAK,
  '#0b1b3f',
  '#ffc531',
  '#8a93a3',
  '#c7d7fe',
];

/** A whole split into parts: one stacked bar, then a row per part. */
export const Breakdown: FC<{
  items: BreakdownItem[];
  total?: number;
  format?: (value: number) => string;
  className?: string;
}> = ({ items, total, format, className }) => {
  const sum = total ?? items.reduce((s, i) => s + i.value, 0);
  // Show every part in the same unit as the whole (₱0.83 billion, not
  // ₱829.7 million next to ₱1.61 billion) so they are easy to compare.
  const fmt =
    format ??
    ((v: number) =>
      sum >= 1_000_000_000
        ? `₱${(v / 1_000_000_000).toFixed(2)} billion`
        : formatPesoWords(v));
  const shown = items.filter(i => i.value > 0);
  const colorOf = (i: number) =>
    shown[i].color ?? BREAKDOWN_COLORS[i % BREAKDOWN_COLORS.length];

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <div
        className='flex h-6 w-full gap-0.5 overflow-hidden rounded md:h-7'
        role='img'
        aria-label={shown
          .map(i => `${i.label} ${formatPercent(i.value / sum)}`)
          .join(', ')}
      >
        {shown.map((item, i) => (
          <div
            key={item.label}
            className='h-full min-w-[3px]'
            style={{ flexGrow: item.value, backgroundColor: colorOf(i) }}
          />
        ))}
      </div>
      <ul className='grid gap-x-8 gap-y-3 sm:grid-cols-2'>
        {shown.map((item, i) => (
          <li key={item.label} className='flex items-start gap-2.5'>
            <span
              className='mt-1 size-3 shrink-0 rounded-[3px]'
              style={{ backgroundColor: colorOf(i) }}
              aria-hidden='true'
            />
            <span className='flex min-w-0 flex-col gap-0.5'>
              <span className='text-[14px] font-medium text-ba-body'>
                {item.label}
              </span>
              <span className='text-[16px] font-bold text-ba-ink md:text-[18px]'>
                {fmt(item.value)} · {formatPercent(item.value / sum)}
              </span>
              {item.hint && (
                <span className='text-[12px] leading-[18px] text-ba-faint'>
                  {item.hint}
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

/** Ranked horizontal bars (Figma: "Chart – Towns ranked"). */
export const RankedBars: FC<{
  rows: {
    key: string;
    label: ReactNode;
    /** Bar length relative to the largest */
    value: number;
    display: ReactNode;
    aside?: ReactNode;
    highlight?: boolean;
  }[];
  labelWidth?: string;
  valueWidth?: string;
  className?: string;
}> = ({
  rows,
  labelWidth = 'md:w-[120px] w-[96px]',
  valueWidth = 'w-[60px] md:w-16',
  className,
}) => {
  const max = Math.max(...rows.map(r => Math.abs(r.value))) || 1;
  return (
    <ul className={cn('flex flex-col gap-2.5', className)}>
      {rows.map(r => (
        <li key={r.key} className='flex items-center gap-2 md:gap-3'>
          <span
            className={cn(
              'shrink-0 truncate text-[13px] font-medium text-ba-body',
              labelWidth
            )}
          >
            {r.label}
          </span>
          <span className='flex h-4 min-w-0 flex-1 items-center'>
            <span
              className='h-3.5 rounded-r'
              style={{
                width: `${Math.max((Math.abs(r.value) / max) * 100, 0.5)}%`,
                backgroundColor: r.highlight ? BAR_STRONG : BAR_WEAK,
              }}
            />
          </span>
          <span
            className={cn(
              'shrink-0 text-right text-[13px] font-semibold text-ba-ink tabular-nums md:text-left',
              valueWidth
            )}
          >
            {r.display}
          </span>
          {r.aside !== undefined && (
            <span className='w-12 shrink-0 text-[12px] whitespace-nowrap text-ba-muted tabular-nums'>
              {r.aside}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
};
