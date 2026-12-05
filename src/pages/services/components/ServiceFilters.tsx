import { FC, useState } from 'react';

import { CheckIcon, ListIcon, SlidersHorizontalIcon } from 'lucide-react';

import { chipClass } from '@/components/site';
import { cn } from '@/lib/utils';

import { SERVICE_CATEGORIES } from '../serviceModel';

export type ModeFilter = 'walk-in' | 'online';
export type SourceFilter = 'official' | 'community';

export interface ServiceFilterState {
  category: string;
  modes: ModeFilter[];
  sources: SourceFilter[];
}

interface ServiceFiltersProps extends ServiceFilterState {
  /** Number of matching services per category slug, plus 'all' */
  counts: Record<string, number>;
  charterOnly: boolean;
  onCategory: (slug: string) => void;
  onModes: (modes: ModeFilter[]) => void;
  onSources: (sources: SourceFilter[]) => void;
  onClear: () => void;
}

const MODE_OPTIONS: { value: ModeFilter; label: string }[] = [
  { value: 'walk-in', label: 'Walk-in' },
  { value: 'online', label: 'Online' },
];

const SOURCE_OPTIONS: { value: SourceFilter; label: string; testId: string }[] =
  [
    {
      value: 'official',
      label: 'Official citizen’s charter',
      testId: 'filter-source-official',
    },
    {
      value: 'community',
      label: 'Community-added',
      testId: 'filter-source-community',
    },
  ];

const toggle = <T,>(list: T[], value: T) =>
  list.includes(value) ? list.filter(v => v !== value) : [...list, value];

const GroupLabel: FC<{ children: string; id?: string }> = ({
  children,
  id,
}) => (
  <p
    id={id}
    className='text-[12px] font-bold tracking-[0.72px] text-ba-faint uppercase'
  >
    {children}
  </p>
);

const Checkbox: FC<{
  checked: boolean;
  label: string;
  onChange: () => void;
  testId?: string;
}> = ({ checked, label, onChange, testId }) => (
  <label className='flex cursor-pointer items-center gap-2.5 py-0.5 text-[14px] font-medium text-ba-body'>
    <input
      type='checkbox'
      checked={checked}
      onChange={onChange}
      data-testid={testId}
      className='peer sr-only'
    />
    <span
      className={cn(
        'flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border-[1.5px] transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-ba-blue peer-focus-visible:ring-offset-1',
        checked
          ? 'border-ba-blue bg-ba-blue text-white'
          : 'border-[#d0d5dd] bg-white'
      )}
      aria-hidden='true'
    >
      {checked && <CheckIcon className='size-3' strokeWidth={3} />}
    </span>
    {label}
  </label>
);

const CheckGroups: FC<
  Pick<ServiceFiltersProps, 'modes' | 'sources' | 'onModes' | 'onSources'>
> = ({ modes, sources, onModes, onSources }) => (
  <>
    <fieldset className='flex flex-col gap-2.5'>
      <legend className='mb-2.5'>
        <GroupLabel>How to apply</GroupLabel>
      </legend>
      {MODE_OPTIONS.map(o => (
        <Checkbox
          key={o.value}
          label={o.label}
          checked={modes.includes(o.value)}
          onChange={() => onModes(toggle(modes, o.value))}
        />
      ))}
    </fieldset>
    <fieldset className='flex flex-col gap-2.5'>
      <legend className='mb-2.5'>
        <GroupLabel>Source</GroupLabel>
      </legend>
      {SOURCE_OPTIONS.map(o => (
        <Checkbox
          key={o.value}
          label={o.label}
          testId={o.testId}
          checked={sources.includes(o.value)}
          onChange={() => onSources(toggle(sources, o.value))}
        />
      ))}
    </fieldset>
  </>
);

const categoryOptions = [
  { slug: 'all', label: 'All categories', icon: ListIcon },
  ...SERVICE_CATEGORIES,
];

/** Desktop filter column (Figma 64:3629): categories with counts + checks. */
export const ServiceFilterSidebar: FC<ServiceFiltersProps> = props => {
  const { category, counts, onCategory, onClear } = props;
  const active =
    category !== 'all' || props.modes.length > 0 || props.sources.length > 0;

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex items-center justify-between'>
        <h2 className='text-[18px] font-bold text-ba-ink'>Filter</h2>
        {active && (
          <button
            type='button'
            onClick={onClear}
            className='text-[14px] font-semibold text-ba-blue hover:underline'
          >
            Clear all
          </button>
        )}
      </div>

      <nav aria-labelledby='filter-category' className='flex flex-col gap-0.5'>
        <GroupLabel id='filter-category'>Category</GroupLabel>
        <ul className='mt-0.5 flex flex-col gap-0.5'>
          {categoryOptions.map(c => {
            const selected = category === c.slug;
            const count = counts[c.slug] ?? 0;
            if (c.slug !== 'all' && count === 0 && !selected) return null;
            const Icon = c.icon;
            return (
              <li key={c.slug}>
                <button
                  type='button'
                  onClick={() => onCategory(c.slug)}
                  aria-pressed={selected}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-[9px] text-left text-[14px] transition-colors',
                    selected
                      ? 'bg-ba-blue-weak font-semibold text-ba-blue'
                      : 'font-medium text-ba-body hover:bg-ba-surface'
                  )}
                >
                  <Icon
                    className={cn(
                      'size-[18px] shrink-0',
                      selected ? 'text-ba-blue' : 'text-ba-muted'
                    )}
                    aria-hidden='true'
                  />
                  <span className='min-w-0 flex-1'>{c.label}</span>
                  <span
                    className={cn(
                      'text-[13px] tabular-nums',
                      selected ? 'font-bold text-ba-blue' : 'text-ba-faint'
                    )}
                  >
                    {count}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {!props.charterOnly && <CheckGroups {...props} />}
    </div>
  );
};

/** Phone/tablet filters: category chips that scroll + a "More filters" panel. */
export const ServiceFilterBar: FC<ServiceFiltersProps> = props => {
  const { category, counts, onCategory, onClear } = props;
  const [open, setOpen] = useState(false);
  const checks = props.modes.length + props.sources.length;

  return (
    <div className='flex flex-col gap-3'>
      <div
        className='-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]'
        role='group'
        aria-label='Category'
      >
        {categoryOptions.map(c => {
          const selected = category === c.slug;
          const count = counts[c.slug] ?? 0;
          if (c.slug !== 'all' && count === 0 && !selected) return null;
          return (
            <button
              key={c.slug}
              type='button'
              onClick={() => onCategory(c.slug)}
              aria-pressed={selected}
              className={cn(chipClass(selected), 'shrink-0')}
            >
              {c.slug === 'all' ? 'All' : c.label}
              <span
                className={cn(
                  'text-[12px] tabular-nums',
                  selected ? 'text-ba-blue' : 'text-ba-faint'
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
      {!props.charterOnly && (
        <div className='flex items-center gap-3'>
          <button
            type='button'
            onClick={() => setOpen(o => !o)}
            aria-expanded={open}
            data-testid='filter-bar-toggle'
            className={cn(chipClass(open || checks > 0), 'rounded-[10px]')}
          >
            <SlidersHorizontalIcon className='size-4' aria-hidden='true' />
            More filters
            {checks > 0 && (
              <span className='flex size-5 items-center justify-center rounded-full bg-ba-blue text-[11px] font-bold text-white'>
                {checks}
              </span>
            )}
          </button>
          {(category !== 'all' || checks > 0) && (
            <button
              type='button'
              onClick={onClear}
              className='text-[14px] font-semibold text-ba-blue hover:underline'
            >
              Clear all
            </button>
          )}
        </div>
      )}
      {open && !props.charterOnly && (
        <div className='grid grid-cols-1 gap-5 rounded-2xl border border-ba-line bg-white p-4 sm:grid-cols-2'>
          <CheckGroups {...props} />
        </div>
      )}
    </div>
  );
};

type Audience = 'public' | 'internal' | 'all';

/** Narrow the published edition to an office or audience. */
export function CharterFilters({
  offices,
  selectedOffice,
  audience,
  onOffice,
  onAudience,
}: {
  offices: string[];
  selectedOffice: string | null;
  audience: Audience;
  onOffice: (office: string | null) => void;
  onAudience: (audience: Audience) => void;
}) {
  return (
    <div className='grid gap-3 sm:grid-cols-2'>
      <label className='flex min-w-0 flex-col gap-1 text-sm font-semibold text-ba-ink'>
        Office or facility
        <select
          className='w-full truncate rounded-[10px] border border-ba-line bg-ba-surface p-3'
          value={selectedOffice ?? ''}
          onChange={e => onOffice(e.target.value || null)}
        >
          <option value=''>All offices and facilities</option>
          {offices.map(name => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      <label className='flex min-w-0 flex-col gap-1 text-sm font-semibold text-ba-ink'>
        Audience
        <select
          className='rounded-[10px] border border-ba-line bg-ba-surface p-3'
          value={audience}
          onChange={e => onAudience(e.target.value as typeof audience)}
        >
          <option value='all'>All audiences</option>
          <option value='public'>Public services</option>
          <option value='internal'>Internal services</option>
        </select>
      </label>
    </div>
  );
}
