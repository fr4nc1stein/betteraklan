import { useMemo, useState } from 'react';

import { BookOpenIcon, UsersIcon } from 'lucide-react';

import { ArrowLink, PageHead } from '@/components/site';

import { lguLabels } from '@/lib/lguLabels';

import {
  Avatar,
  HelpWanted,
  SearchField,
  SourceLine,
  SuggestLink,
} from '../components/DirectoryUI';
import {
  Committee,
  formatPersonName,
  provincialBoard,
  withHonorific,
} from '../lib/directory';

const CommitteeCard = ({ committee }: { committee: Committee }) => {
  const chair = committee.chairperson
    ? withHonorific(committee.chairperson)
    : undefined;
  return (
    <article className='flex flex-col rounded-[18px] border border-ba-line bg-white px-5 py-2'>
      <div className='flex items-start gap-3 py-3'>
        <span
          className='flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-ba-blue-weak text-ba-blue'
          aria-hidden='true'
        >
          <BookOpenIcon className='size-4' />
        </span>
        <h2 className='text-base leading-snug font-bold text-ba-ink'>
          {formatPersonName(committee.committee)}
        </h2>
      </div>
      <ul>
        {chair && (
          <li className='flex items-center gap-3 border-t border-ba-line py-2.5'>
            <Avatar name={chair} index={2} />
            <div className='flex min-w-0 flex-col gap-px'>
              <p className='text-[15px] font-semibold text-ba-ink'>{chair}</p>
              <p className='text-[13px] text-ba-muted'>Chairperson</p>
            </div>
          </li>
        )}
        {committee.members?.map((m, i) => {
          const name = withHonorific(m.name);
          return (
            <li
              key={`${m.name}-${i}`}
              className='flex items-center gap-3 border-t border-ba-line py-2.5'
            >
              <Avatar name={name} index={i + 3} />
              <div className='flex min-w-0 flex-col gap-px'>
                <p className='text-[15px] font-semibold text-ba-ink'>{name}</p>
                <p className='text-[13px] text-ba-muted'>
                  {m.role ?? 'Member'}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </article>
  );
};

export default function MunicipalCommitteesPage() {
  const [query, setQuery] = useState('');
  const committees = useMemo(
    () => provincialBoard?.permanent_committees ?? [],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return committees;
    return committees.filter(
      c =>
        c.committee.toLowerCase().includes(q) ||
        c.chairperson?.toLowerCase().includes(q) ||
        c.members?.some(m => m.name.toLowerCase().includes(q))
    );
  }, [committees, query]);

  return (
    <>
      <PageHead
        breadcrumbs={[
          { label: 'Government', href: '/government' },
          {
            label: 'Elected officials',
            href: '/government/elected-officials',
          },
          { label: 'Standing committees' },
        ]}
        title='Standing committees'
        description={`Committees of the Provincial Board (${lguLabels.body}): who chairs each one and who sits on it.`}
      >
        {committees.length > 0 && (
          <SearchField
            value={query}
            onChange={setQuery}
            label='Search committees'
            placeholder='Search a committee or a board member'
            className='w-full md:max-w-[560px]'
          />
        )}
      </PageHead>

      <div className='ba-container flex flex-col gap-6 pt-2 pb-14 md:pb-16'>
        {committees.length === 0 ? (
          <HelpWanted
            icon={UsersIcon}
            title='Standing committees aren’t listed yet'
            text='Know who chairs which committee? Help us add them.'
            action='Add committee info'
            issueTitle={`Add ${lguLabels.body} standing committees`}
          />
        ) : (
          <>
            <p className='text-sm text-ba-muted' aria-live='polite'>
              {filtered.length === committees.length
                ? `${committees.length} committees`
                : `${filtered.length} of ${committees.length} committees match “${query.trim()}”`}
            </p>
            {filtered.length > 0 ? (
              <div className='grid items-start gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3'>
                {filtered.map(c => (
                  <CommitteeCard key={c.committee} committee={c} />
                ))}
              </div>
            ) : (
              <p className='rounded-[18px] bg-ba-surface px-5 py-8 text-center text-[15px] text-ba-muted'>
                No committee matches “{query.trim()}”.
              </p>
            )}
          </>
        )}

        <ArrowLink to='/government/elected-officials'>
          All elected officials
        </ArrowLink>

        <SourceLine>
          Source: BetterAklan directory of the {lguLabels.body}. Spot an error?{' '}
          <SuggestLink title='Update to standing committees'>
            Tell us
          </SuggestLink>
          .
        </SourceLine>
      </div>
    </>
  );
}
