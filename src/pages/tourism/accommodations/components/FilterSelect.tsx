import { ChevronDownIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

export interface FilterOption<T extends string> {
  value: T;
  label: string;
  /** Result count shown in the open list: "Balabag (264)" */
  count?: number;
}

interface FilterSelectProps<T extends string> {
  label: string;
  value: T;
  options: FilterOption<T>[];
  onChange: (value: T) => void;
  className?: string;
}

/**
 * Figma: "Select / …" — "Barangay: All ⌄". A native select laid over the
 * visible text, so the control is only as wide as the current choice.
 */
export function FilterSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: FilterSelectProps<T>) {
  const current = options.find(o => o.value === value) ?? options[0];
  return (
    <label
      className={cn(
        'relative flex shrink-0 cursor-pointer items-center gap-2 rounded-[10px] border border-ba-line bg-white px-3.5 py-[11px] text-[14px] whitespace-nowrap focus-within:border-ba-blue focus-within:ring-2 focus-within:ring-ba-blue/20 hover:border-ba-blue-line',
        className
      )}
    >
      <span className='text-ba-muted'>{label}:</span>
      <span className='font-semibold text-ba-ink' aria-hidden='true'>
        {current?.label}
      </span>
      <ChevronDownIcon className='size-4 text-ba-muted' aria-hidden='true' />
      <select
        value={value}
        onChange={e => onChange(e.target.value as T)}
        className='absolute inset-0 size-full cursor-pointer appearance-none opacity-0'
      >
        {options.map(o => (
          <option key={o.value} value={o.value}>
            {o.count != null ? `${o.label} (${o.count})` : o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
