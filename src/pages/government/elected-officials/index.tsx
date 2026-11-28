import { Link } from 'react-router-dom';

import {
  ArrowRightIcon,
  BookOpenIcon,
  Building2Icon,
  ExternalLinkIcon,
  MapPinIcon,
  PhoneIcon,
  UsersIcon,
} from 'lucide-react';

import { NotListed, PageHead, buttonSecondary } from '@/components/site';

import { config } from '@/lib/lguConfig';
import { lguLabels } from '@/lib/lguLabels';
import { cn } from '@/lib/utils';

import departmentsData from '@/data/directory/departments.json';
import executiveData from '@/data/directory/executive.json';

import {
  Avatar,
  HelpWanted,
  SourceLine,
  SuggestLink,
} from '../components/DirectoryUI';
import {
  BoardMember,
  formatPersonName,
  provincialBoard,
  telHref,
  withHonorific,
} from '../lib/directory';

interface ExecutiveOfficial {
  slug: string;
  name: string;
  role: string;
  office?: string;
  address?: string;
  phone?: string | null;
  isElected: boolean;
}

const absoluteUrl = (url?: string | null) =>
  url ? (/^https?:\/\//.test(url) ? url : `https://${url}`) : undefined;

/** "Office of the Governor, Provincial Capitol" */
function officeLine(o: ExecutiveOfficial): string {
  const office = (o.office ?? '').replace(/\s+—\s+/g, ', ');
  if (/^vice governor/i.test(o.role))
    return `${office} · presides over the Provincial Board`;
  if (o.address?.includes(lguLabels.seat) && !office.includes(lguLabels.seat))
    return `${office}, ${lguLabels.seat}`;
  return office;
}

const LeaderCard = ({
  leader,
  index,
}: {
  leader: ExecutiveOfficial;
  index: number;
}) => {
  const name = withHonorific(leader.name);
  const tel = telHref(leader.phone);
  return (
    <article className='flex gap-4 rounded-[18px] border border-ba-line bg-white p-5 shadow-[0_4px_7px_rgba(10,23,51,0.04)] md:gap-[18px] md:p-[22px]'>
      <Avatar name={name} index={index} size='lg' />
      <div className='flex min-w-0 flex-1 flex-col items-start gap-1.5'>
        <span className='rounded-full bg-ba-blue-weak px-2.5 py-[3px] text-xs leading-[normal] font-bold text-ba-blue uppercase'>
          {leader.role.replace(/,\s*/g, ' · ')}
        </span>
        <h3 className='text-lg leading-6 font-bold text-ba-ink md:text-xl md:leading-[26px]'>
          {name}
        </h3>
        <p className='text-sm text-ba-muted'>{officeLine(leader)}</p>
        <div className='pt-1.5'>
          {leader.phone && tel ? (
            <a href={tel} className={cn(buttonSecondary, 'px-3.5 py-2')}>
              <PhoneIcon className='size-4' aria-hidden='true' />
              Call {leader.phone}
            </a>
          ) : (
            <NotListed
              className='text-[13px]'
              label='No office line listed yet'
            />
          )}
        </div>
      </div>
    </article>
  );
};

const MemberList = ({
  title,
  members,
  startIndex,
}: {
  title: string;
  members: BoardMember[];
  startIndex: number;
}) => (
  <section
    aria-label={title}
    className='flex flex-col rounded-[18px] border border-ba-line bg-white px-5 py-2'
  >
    <div className='flex items-center justify-between gap-3 py-3'>
      <h3 className='text-base font-bold text-ba-ink'>{title}</h3>
      <span className='text-[13px] whitespace-nowrap text-ba-muted'>
        {members.length} {members.length === 1 ? 'member' : 'members'}
      </span>
    </div>
    <ul>
      {members.map((m, i) => {
        const name = formatPersonName(m.name);
        const role = /board member/i.test(m.role)
          ? 'Board Member'
          : m.role.replace(/\s+—.*$/, '');
        return (
          <li
            key={m.name}
            className='flex items-center gap-3 border-t border-ba-line py-2.5'
          >
            <Avatar name={name} index={startIndex + i} />
            <div className='flex min-w-0 flex-1 flex-col gap-px'>
              <p className='text-[15px] leading-[normal] font-semibold text-ba-ink'>
                {name}
              </p>
              <p className='text-[13px] leading-[normal] text-ba-muted'>
                {role}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  </section>
);

export default function ElectedOfficialsPage() {
  const leaders = (executiveData as ExecutiveOfficial[]).filter(
    o => o.isElected
  );

  const board = provincialBoard;
  const members = board?.officials ?? [];
  const district1 = members.filter(m => /1st district/i.test(m.role));
  const district2 = members.filter(m => /2nd district/i.test(m.role));
  const others = members.filter(
    m => !/district/i.test(m.role) && !/presiding officer/i.test(m.role)
  );
  const committees = board?.permanent_committees ?? [];
  const boardAddress = board?.address?.replace(
    new RegExp(`,\\s*${config.lgu.province}$`),
    ''
  );
  const boardWebsite = absoluteUrl(board?.website);
  const otherOffices = Math.max(departmentsData.length - 3, 0);

  return (
    <>
      <PageHead
        breadcrumbs={[
          { label: 'Government', href: '/government' },
          { label: 'Elected officials' },
        ]}
        title='Elected officials'
        description={`Who leads the ${config.lgu.fullName}: the Governor and Vice Governor, the district representatives, and the Provincial Board (${lguLabels.body}).`}
      />

      <div className='ba-container flex flex-col gap-10 pt-2 pb-14 md:gap-12 md:pb-16'>
        {/* Executive and representatives */}
        <section
          aria-labelledby='executive-heading'
          className='flex flex-col gap-4'
        >
          <h2
            id='executive-heading'
            className='text-[22px] font-extrabold tracking-[-0.12px] text-ba-ink md:text-2xl'
          >
            Executive and representatives
          </h2>
          <div className='grid gap-4 md:grid-cols-2 md:gap-5'>
            {leaders.map((leader, i) => (
              <LeaderCard key={leader.slug} leader={leader} index={i + 2} />
            ))}
          </div>
        </section>

        {/* Provincial Board */}
        {board && (
          <section
            aria-labelledby='board-heading'
            className='flex flex-col gap-4'
          >
            <div className='flex flex-col gap-1'>
              <h2
                id='board-heading'
                className='text-[22px] font-extrabold tracking-[-0.12px] text-ba-ink md:text-2xl'
              >
                Provincial Board ({lguLabels.body})
              </h2>
              <p className='text-[15px] text-ba-muted'>
                Makes provincial ordinances.
                {boardAddress && ` Meets at the ${boardAddress}.`}
              </p>
            </div>

            <div className='grid items-start gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3 lg:items-stretch'>
              {district1.length > 0 && (
                <MemberList
                  title='1st District'
                  members={district1}
                  startIndex={0}
                />
              )}
              {district2.length > 0 && (
                <MemberList
                  title='2nd District'
                  members={district2}
                  startIndex={district1.length}
                />
              )}
              {others.length > 0 && (
                <MemberList
                  title='Ex-officio & secretariat'
                  members={others}
                  startIndex={district1.length + district2.length}
                />
              )}
            </div>

            {(boardAddress || boardWebsite) && (
              <div className='flex flex-col gap-3 rounded-[14px] bg-ba-surface px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6'>
                {board.address && (
                  <p className='flex items-center gap-2 text-sm font-medium text-ba-body'>
                    <MapPinIcon
                      className='size-[18px] shrink-0 text-ba-muted'
                      aria-hidden='true'
                    />
                    {board.address}
                  </p>
                )}
                {boardWebsite && (
                  <a
                    href={boardWebsite}
                    target='_blank'
                    rel='noreferrer'
                    className='inline-flex items-center gap-1.5 text-sm font-semibold text-ba-blue hover:underline'
                  >
                    Official {lguLabels.body} website
                    <ExternalLinkIcon
                      className='size-[15px]'
                      aria-hidden='true'
                    />
                  </a>
                )}
              </div>
            )}
          </section>
        )}

        {/* Committees and departments */}
        <div className='grid gap-4 md:grid-cols-2 md:gap-5'>
          {committees.length > 0 ? (
            <Link
              to='/government/elected-officials/committees'
              className='group flex items-center gap-4 rounded-[18px] border border-ba-line bg-white p-5 transition-colors hover:border-ba-blue-line md:p-[22px]'
            >
              <span
                className='flex size-12 shrink-0 items-center justify-center rounded-xl bg-ba-surface text-ba-muted'
                aria-hidden='true'
              >
                <BookOpenIcon className='size-[22px]' />
              </span>
              <span className='flex min-w-0 flex-1 flex-col gap-1'>
                <span className='text-base font-bold text-ba-ink'>
                  {committees.length} standing committees
                </span>
                <span className='text-sm text-ba-muted'>
                  Who chairs each committee and who sits on it
                </span>
              </span>
              <ArrowRightIcon
                className='size-5 shrink-0 text-ba-blue transition-transform group-hover:translate-x-0.5'
                aria-hidden='true'
              />
            </Link>
          ) : (
            <HelpWanted
              icon={UsersIcon}
              title='Standing committees aren’t listed yet'
              text='Know who chairs which committee? Help us add them.'
              action='Add committee info'
              issueTitle={`Add ${lguLabels.body} standing committees`}
            />
          )}

          <Link
            to='/government/departments'
            className='group flex items-center gap-4 rounded-[18px] bg-ba-blue-weak p-5 transition-colors hover:bg-[#e2ecff] md:p-[22px]'
          >
            <span
              className='flex size-12 shrink-0 items-center justify-center rounded-xl bg-white text-ba-blue'
              aria-hidden='true'
            >
              <Building2Icon className='size-[22px]' />
            </span>
            <span className='flex min-w-0 flex-1 flex-col gap-1'>
              <span className='text-base font-bold text-ba-ink'>
                Looking for a department head?
              </span>
              <span className='text-sm text-ba-muted'>
                Treasurer, Assessor, Engineer and {otherOffices} other
                provincial offices
              </span>
            </span>
            <ArrowRightIcon
              className='size-5 shrink-0 text-ba-blue transition-transform group-hover:translate-x-0.5'
              aria-hidden='true'
            />
          </Link>
        </div>

        <SourceLine>
          Source: BetterAklan directory of provincial officials. Spot a change
          after an election or a wrong number?{' '}
          <SuggestLink title='Update to elected officials'>Tell us</SuggestLink>
          .
        </SourceLine>
      </div>
    </>
  );
}
