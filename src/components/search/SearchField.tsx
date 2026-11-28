import { FC, FormEvent, useId, useRef } from 'react';

import { SearchIcon, XIcon } from 'lucide-react';

import { chipClass } from '@/components/site';
import { cn } from '@/lib/utils';

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  /** Called on Enter / the Search button */
  onSubmit?: (value: string) => void;
  placeholder: string;
  /** Accessible name for the input */
  label: string;
  autoFocus?: boolean;
  /** Blue outline, e.g. on the results page where the query is the subject */
  highlighted?: boolean;
  className?: string;
}

/**
 * Big search box with a blue "Search" button (Figma: "Search field" in the
 * Services page head and the Search results head). Shows a clear button
 * once there is text.
 */
export const SearchField: FC<SearchFieldProps> = ({
  value,
  onChange,
  onSubmit,
  placeholder,
  label,
  autoFocus,
  highlighted,
  className,
}) => {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit?.(value.trim());
  };

  return (
    <form
      role='search'
      onSubmit={submit}
      className={cn(
        'flex w-full items-center gap-2 rounded-[14px] border border-ba-line bg-white py-1.5 pr-1.5 pl-3.5 shadow-[0_6px_9px_rgba(10,23,51,0.06)] transition-[border-color,box-shadow] focus-within:border-ba-blue focus-within:ring-1 focus-within:ring-ba-blue md:gap-3 md:py-2 md:pr-2 md:pl-5',
        highlighted && 'border-ba-blue ring-1 ring-ba-blue',
        className
      )}
    >
      <label htmlFor={id} className='sr-only'>
        {label}
      </label>
      <SearchIcon
        className='size-5 shrink-0 text-ba-muted md:size-[22px]'
        aria-hidden='true'
      />
      <input
        ref={inputRef}
        id={id}
        type='search'
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        autoComplete='off'
        enterKeyHint='search'
        className='min-w-0 flex-1 bg-transparent py-2 text-[16px] font-medium text-ba-ink placeholder:font-normal placeholder:text-ba-faint focus:outline-none md:text-[17px] [&::-webkit-search-cancel-button]:hidden'
      />
      {value && (
        <button
          type='button'
          onClick={() => {
            onChange('');
            inputRef.current?.focus();
          }}
          className='flex size-8 shrink-0 items-center justify-center rounded-full text-ba-faint hover:bg-ba-surface hover:text-ba-ink'
          aria-label='Clear search'
        >
          <XIcon className='size-[18px]' aria-hidden='true' />
        </button>
      )}
      <button
        type='submit'
        className='shrink-0 rounded-[10px] bg-ba-blue px-4 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-ba-blue-hover focus-visible:ring-2 focus-visible:ring-ba-blue focus-visible:ring-offset-2 focus-visible:outline-none md:px-6 md:py-[13px]'
      >
        Search
      </button>
    </form>
  );
};

interface PopularSearchesProps {
  items: string[];
  onPick: (term: string) => void;
  /** Highlights the chip matching the current query */
  current?: string;
  className?: string;
}

/** "Popular:" chip row under a search field. Scrolls sideways on phones. */
export const PopularSearches: FC<PopularSearchesProps> = ({
  items,
  onPick,
  current,
  className,
}) => (
  <div
    className={cn(
      '-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0',
      className
    )}
  >
    <span className='shrink-0 text-[14px] font-medium text-ba-muted'>
      Popular:
    </span>
    {items.map(term => (
      <button
        key={term}
        type='button'
        onClick={() => onPick(term)}
        className={chipClass(current?.toLowerCase() === term.toLowerCase())}
        aria-pressed={current?.toLowerCase() === term.toLowerCase()}
      >
        {term}
      </button>
    ))}
  </div>
);
