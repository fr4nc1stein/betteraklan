import { FC, useState } from 'react';

import { Link } from 'react-router-dom';

import { ChevronDownIcon, ChevronRightIcon, XIcon } from 'lucide-react';

import { buttonSecondary } from '@/components/site';

import { cn } from '@/lib/utils';

import { KindChip, PlacePhoto } from './kinds';
import { INTERESTS, InterestId, searchTourism } from './search';

const PAGE = 12;

/** Results under the hero for a search and / or interest chip. */
export const TourismSearchResults: FC<{
  query: string;
  interest: InterestId | null;
  onClear: () => void;
}> = ({ query, interest, onClear }) => {
  const [shown, setShown] = useState(PAGE);
  const results = searchTourism(query, interest);
  const filter = INTERESTS.find(i => i.id === interest);
  const q = query.trim();

  const heading =
    results.length === 0
      ? 'Nothing found'
      : `${results.length} ${
          filter ? filter.noun : results.length === 1 ? 'result' : 'results'
        }${q ? ` for “${q}”` : ''}`;

  return (
    <section
      id='search-results'
      aria-live='polite'
      aria-labelledby='search-results-title'
      className='scroll-mt-20 border-b border-ba-line bg-white py-8 md:py-10'
    >
      <div className='ba-container flex flex-col gap-5'>
        <div className='flex items-center justify-between gap-4'>
          <h2
            id='search-results-title'
            className='text-[22px] leading-7 font-extrabold tracking-[-0.2px] text-ba-ink md:text-[28px] md:leading-9'
          >
            {heading}
          </h2>
          <button type='button' onClick={onClear} className={buttonSecondary}>
            <XIcon className='size-4' aria-hidden='true' />
            Clear
          </button>
        </div>

        {results.length === 0 ? (
          <p className='text-[15px] leading-6 text-ba-muted'>
            Try a town name or another word, or browse the towns below. Is a
            place missing?{' '}
            <Link
              to='/contribute'
              className='font-semibold text-ba-blue hover:underline'
            >
              Add it
            </Link>
          </p>
        ) : (
          <ul className='grid gap-3 md:grid-cols-2 lg:grid-cols-3'>
            {results.slice(0, shown).map(item => (
              <li key={item.id}>
                <Link
                  to={item.href}
                  className='group flex items-center gap-3 rounded-[14px] border border-ba-line bg-white p-3 transition-colors hover:border-ba-blue-line hover:bg-ba-blue-weak/40'
                >
                  <PlacePhoto
                    photo={item.photo}
                    kind={
                      item.type === 'spot'
                        ? (item.kind ?? 'culture')
                        : item.type === 'town'
                          ? 'beach'
                          : item.type === 'festival'
                            ? 'festival'
                            : 'food'
                    }
                    compact
                    className='size-14 shrink-0 rounded-[10px]'
                  />
                  <span className='flex min-w-0 flex-1 flex-col items-start gap-1'>
                    {item.type === 'town' ? (
                      <span className='text-xs font-semibold text-ba-blue'>
                        Town
                      </span>
                    ) : (
                      <KindChip
                        kind={
                          item.type === 'spot'
                            ? (item.kind ?? 'culture')
                            : item.type
                        }
                        className='px-2 py-0.5'
                      />
                    )}
                    <span className='line-clamp-1 text-[15px] font-bold text-ba-ink group-hover:text-ba-blue'>
                      {item.title}
                    </span>
                    <span className='text-[13px] text-ba-muted'>
                      {item.type === 'town' ? 'Town page' : item.townName}
                    </span>
                  </span>
                  <ChevronRightIcon
                    className='size-4 shrink-0 text-ba-faint'
                    aria-hidden='true'
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}

        {results.length > shown && (
          <button
            type='button'
            onClick={() => setShown(s => s + PAGE)}
            className={cn(buttonSecondary, 'self-center')}
          >
            Show {Math.min(PAGE, results.length - shown)} more of{' '}
            {results.length - shown}
            <ChevronDownIcon className='size-4' aria-hidden='true' />
          </button>
        )}
      </div>
    </section>
  );
};
