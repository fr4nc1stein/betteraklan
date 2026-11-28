import { useMemo, useState } from 'react';

import { Link } from 'react-router-dom';

import { ChevronRightIcon, PhoneIcon } from 'lucide-react';

import { NotListed, PageHead, buttonSecondary } from '@/components/site';

import { cn } from '@/lib/utils';

import {
  SearchField,
  SourceLine,
  SuggestLink,
} from '../components/DirectoryUI';
import {
  DEPARTMENT_GROUPS,
  Office,
  capitolTrunkline,
  offices,
  phoneLabel,
  telHref,
  towns,
} from '../lib/directory';

const COLUMNS =
  'grid grid-cols-[minmax(0,1fr)_18px] gap-x-4 md:grid-cols-[minmax(0,52fr)_minmax(0,34fr)_minmax(0,28fr)_18px]';

const OfficeRow = ({ office }: { office: Office }) => {
  const phone = office.phones[0];
  const tel = telHref(phone);
  return (
    <li
      className={cn(
        COLUMNS,
        'relative items-center gap-y-1 border-t border-ba-line px-4 py-3.5 transition-colors hover:bg-ba-surface/70 md:px-5'
      )}
    >
      <Link
        to={office.slug}
        className='col-start-1 row-start-1 text-[15px] leading-[normal] font-semibold text-ba-ink after:absolute after:inset-0 after:content-[""] hover:text-ba-blue focus-visible:outline-none focus-visible:after:rounded-md focus-visible:after:ring-2 focus-visible:after:ring-ba-blue'
      >
        {office.name}
      </Link>
      <span className='col-start-1 row-start-2 text-sm leading-[normal] text-ba-body md:col-start-2 md:row-start-1'>
        {office.head ?? (
          <NotListed
            label='Head not listed yet'
            className='relative z-10 text-[13px]'
          />
        )}
      </span>
      <span className='col-start-1 row-start-3 md:col-start-3 md:row-start-1'>
        {phone && tel ? (
          <a
            href={tel}
            className='relative z-10 inline-flex items-center gap-1.5 text-sm leading-[normal] font-semibold whitespace-nowrap text-ba-blue hover:underline'
            aria-label={`Call ${office.name}: ${phone}`}
          >
            <PhoneIcon className='size-3.5' aria-hidden='true' />
            {phoneLabel(phone)}
          </a>
        ) : (
          <NotListed className='relative z-10 text-[13px]' />
        )}
      </span>
      <ChevronRightIcon
        className='col-start-2 row-span-3 row-start-1 size-[18px] text-ba-faint md:col-start-4 md:row-span-1'
        aria-hidden='true'
      />
    </li>
  );
};

export default function DepartmentsIndex() {
  const [query, setQuery] = useState('');
  const [groupId, setGroupId] = useState('all');

  const q = query.trim().toLowerCase();
  const matches = useMemo(() => {
    const terms = q.split(/\s+/).filter(Boolean);
    return terms.length
      ? offices.filter(o => terms.every(t => o.haystack.includes(t)))
      : offices;
  }, [q]);

  const groups = DEPARTMENT_GROUPS.map(group => ({
    group,
    total: offices.filter(o => o.group.id === group.id).length,
    items: matches.filter(o => o.group.id === group.id),
  })).filter(g => g.total > 0);

  const visible = groups.filter(
    g => (groupId === 'all' || g.group.id === groupId) && g.items.length > 0
  );
  const visibleCount = visible.reduce((n, g) => n + g.items.length, 0);
  const capital = towns.find(t => t.isCapital)?.name;
  const trunkTel = telHref(capitolTrunkline);

  const chip = (active: boolean) =>
    cn(
      'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-[9px] text-sm font-semibold whitespace-nowrap transition-colors',
      active
        ? 'border-ba-ink bg-ba-ink text-white'
        : 'border-ba-line bg-white text-ba-body hover:border-ba-blue-line hover:bg-ba-blue-weak'
    );
  const chipCount = (active: boolean) =>
    cn('text-xs font-medium', active ? 'text-ba-notice-text' : 'text-ba-faint');

  return (
    <>
      <PageHead
        breadcrumbs={[
          { label: 'Government', href: '/government' },
          { label: 'Departments' },
        ]}
        title='Provincial departments'
        description={`${offices.length} offices at the Provincial Capitol${capital ? ` in ${capital}` : ''}. Find the right one, then call it directly.`}
        actions={
          capitolTrunkline && trunkTel ? (
            <a
              href={trunkTel}
              className='flex w-full items-center gap-3.5 rounded-2xl bg-ba-blue-weak px-[18px] py-4 transition-colors hover:bg-[#e2ecff] md:w-[340px] lg:w-[470px]'
            >
              <span
                className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-ba-blue'
                aria-hidden='true'
              >
                <PhoneIcon className='size-5' />
              </span>
              <span className='flex min-w-0 flex-col gap-0.5'>
                <span className='text-base font-bold text-ba-ink'>
                  Capitol trunkline{' '}
                  <span className='whitespace-nowrap'>{capitolTrunkline}</span>
                </span>
                <span className='text-[13px] leading-[19px] text-ba-muted'>
                  Call it, then dial the office’s local number below.
                </span>
              </span>
            </a>
          ) : undefined
        }
      >
        <div className='flex flex-col gap-4'>
          <SearchField
            value={query}
            onChange={setQuery}
            label='Search provincial offices'
            placeholder='Search an office, a head or a topic'
          />
          <div
            role='group'
            aria-label='Filter by kind of office'
            className='-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden'
          >
            <button
              type='button'
              aria-pressed={groupId === 'all'}
              onClick={() => setGroupId('all')}
              className={chip(groupId === 'all')}
            >
              All
              <span className={chipCount(groupId === 'all')}>
                {matches.length}
              </span>
            </button>
            {groups.map(({ group, items }) => {
              const active = groupId === group.id;
              return (
                <button
                  key={group.id}
                  type='button'
                  aria-pressed={active}
                  onClick={() => setGroupId(active ? 'all' : group.id)}
                  className={chip(active)}
                >
                  {group.label}
                  <span className={chipCount(active)}>{items.length}</span>
                </button>
              );
            })}
          </div>
        </div>
      </PageHead>

      <div className='ba-container flex flex-col gap-6 pt-2 pb-14'>
        {q && (
          <p className='text-sm text-ba-muted' aria-live='polite'>
            {visibleCount}{' '}
            {visibleCount === 1 ? 'office matches' : 'offices match'} “
            {query.trim()}”
          </p>
        )}

        {visible.length === 0 ? (
          <div className='flex flex-col items-start gap-3 rounded-[18px] bg-ba-surface px-5 py-8 md:items-center md:text-center'>
            <p className='text-base font-bold text-ba-ink'>
              No office matches “{query.trim()}”
            </p>
            <p className='text-sm text-ba-muted'>
              Try another word, like “tax”, “jobs” or “roads”, or show all
              offices.
            </p>
            <button
              type='button'
              onClick={() => {
                setQuery('');
                setGroupId('all');
              }}
              className={buttonSecondary}
            >
              Show all {offices.length} offices
            </button>
          </div>
        ) : (
          visible.map(({ group, items }) => {
            const Icon = group.icon;
            return (
              <section
                key={group.id}
                aria-labelledby={`group-${group.id}`}
                className='overflow-hidden rounded-[18px] border border-ba-line bg-white'
              >
                <div className='flex items-center gap-3 bg-ba-surface px-4 py-3.5 md:px-5'>
                  <span
                    className='flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-white text-ba-blue'
                    aria-hidden='true'
                  >
                    <Icon className='size-4' />
                  </span>
                  <h2
                    id={`group-${group.id}`}
                    className='min-w-0 flex-1 text-base font-bold text-ba-ink'
                  >
                    {group.label}
                  </h2>
                  <span className='text-[13px] whitespace-nowrap text-ba-muted'>
                    {items.length} {items.length === 1 ? 'office' : 'offices'}
                  </span>
                </div>
                <div
                  className={cn(
                    COLUMNS,
                    'hidden px-5 py-2.5 text-[11px] font-bold tracking-[0.66px] text-ba-faint uppercase md:grid'
                  )}
                  aria-hidden='true'
                >
                  <span>Office</span>
                  <span>Head</span>
                  <span>Phone</span>
                </div>
                <ul>
                  {items.map(office => (
                    <OfficeRow key={office.slug} office={office} />
                  ))}
                </ul>
              </section>
            );
          })
        )}

        <SourceLine>
          Source: BetterAklan provincial directory. Numbers change, so{' '}
          <SuggestLink title='Wrong number in the provincial directory'>
            tell us
          </SuggestLink>{' '}
          if one is wrong.
        </SourceLine>
      </div>
    </>
  );
}
