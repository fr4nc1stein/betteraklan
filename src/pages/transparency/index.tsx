import { FC } from 'react';

import { Link } from 'react-router-dom';

import {
  ArrowRightIcon,
  ClipboardCheckIcon,
  ExternalLinkIcon,
  FileTextIcon,
  LucideIcon,
  WalletIcon,
  WrenchIcon,
} from 'lucide-react';

import { Breadcrumbs, IconTile } from '@/components/site';
import { Breakdown } from '@/components/data-display/DataBlocks';
import { formatPesoWords } from '@/components/data-display/dataFormat';

import budgetSummary from '@/data/transparency/budgetSummary';
import procurementPlan from '@/data/transparency/procurementPlan';

import {
  DataSources,
  ReportIssue,
  VolunteerNotice,
} from './components/TransparencyBlocks';
import { DPWH_PORTAL_URL } from './components/links';

// Proposed years are not final; the budget page hides them too.
const publishedYears = budgetSummary.filter(y => y.status !== 'proposed');
const currentYear =
  budgetSummary.find(y => y.status === 'current') ??
  publishedYears[publishedYears.length - 1];
const latestActual = [...budgetSummary]
  .reverse()
  .find(y => y.status === 'actual');

interface Tool {
  eyebrow: string;
  title: string;
  description: string;
  source: string;
  cta: string;
  href: string;
  icon: LucideIcon;
}

const tools: Tool[] = [
  {
    eyebrow: 'Budget',
    title: 'Income and spending',
    description: `Year by year, ${publishedYears[0].year} to ${
      publishedYears[publishedYears.length - 1].year
    }: where money comes from and what it is spent on.`,
    source: 'Source: Annual Budget Reports CY 2025 and FY 2026',
    cta: 'Open budget',
    href: '/transparency/budget',
    icon: WalletIcon,
  },
  {
    eyebrow: 'Public works',
    title: 'Roads and buildings',
    description:
      'DPWH infrastructure projects in Aklan, with location, cost and status, on our transparency portal.',
    source: 'Source: DPWH records, via transparency.betteraklan.org',
    cta: 'See projects',
    href: DPWH_PORTAL_URL,
    icon: WrenchIcon,
  },
  {
    eyebrow: 'Procurement',
    title: 'Bids and contracts',
    description: 'What the Province plans to buy and who won the contracts.',
    source: `Source: Annual Procurement Plan ${procurementPlan[procurementPlan.length - 1].year} and PhilGEPS`,
    cta: 'See contracts',
    href: '/transparency/procurement',
    icon: ClipboardCheckIcon,
  },
];

const ToolCard: FC<{ tool: Tool }> = ({ tool }) => {
  const external = /^https?:\/\//.test(tool.href);
  const body = (
    <>
      <IconTile icon={tool.icon} className='size-12' />
      <p className='mt-1 text-[13px] font-bold tracking-[1.04px] text-ba-blue uppercase'>
        {tool.eyebrow}
      </p>
      <h2 className='text-[19px] font-bold text-ba-ink md:text-[20px]'>
        {tool.title}
      </h2>
      <p className='text-[15px] leading-[22px] text-ba-muted'>
        {tool.description}
      </p>
      <p className='mt-auto flex items-start gap-1.5 pt-1 text-[12px] text-ba-faint'>
        <FileTextIcon className='mt-px size-3.5 shrink-0' aria-hidden='true' />
        {tool.source}
      </p>
      <span className='inline-flex items-center gap-1.5 text-[15px] font-semibold text-ba-blue group-hover:underline'>
        {tool.cta}
        {external ? (
          <ExternalLinkIcon className='size-4' aria-hidden='true' />
        ) : (
          <ArrowRightIcon className='size-4' aria-hidden='true' />
        )}
        {external && <span className='sr-only'>(opens in a new tab)</span>}
      </span>
    </>
  );
  const cls =
    'group flex h-full flex-col items-start gap-3 rounded-[18px] border border-ba-line bg-white p-5 transition-colors hover:border-ba-blue-line md:p-6';
  return external ? (
    <a href={tool.href} target='_blank' rel='noreferrer' className={cls}>
      {body}
    </a>
  ) : (
    <Link to={tool.href} className={cls}>
      {body}
    </Link>
  );
};

export default function TransparencyIndex() {
  const headlineTotal =
    currentYear.income.totalReceipts ??
    currentYear.expenditure?.totalExpenditures;

  const income = latestActual?.income;
  const received = income?.totalReceipts;

  return (
    <>
      <header className='ba-container pt-6 pb-6 md:pt-9 md:pb-7'>
        <Breadcrumbs items={[{ label: 'Transparency' }]} />
        <VolunteerNotice className='mt-4' />
        <h1 className='mt-4 text-[32px] leading-[38px] font-extrabold tracking-[-0.5px] text-ba-ink md:text-[44px] md:leading-[50px] md:tracking-[-0.66px]'>
          Open government
        </h1>
        <p className='mt-3 max-w-[900px] text-base leading-6 text-ba-muted md:mt-4 md:text-[18px] md:leading-[27px]'>
          See how the Province of Aklan raises and spends money, what it builds,
          and who it buys from.
        </p>
      </header>

      <div className='ba-container flex flex-col gap-5 md:gap-7'>
        {/* Budget headline: the number first, then where it comes from */}
        <section
          aria-label='Budget headline'
          className='grid gap-5 md:gap-6 lg:grid-cols-[400px_minmax(0,1fr)]'
        >
          <div className='flex flex-col gap-2.5 rounded-[20px] bg-ba-navy p-6 md:p-7'>
            <p className='text-[13px] font-bold tracking-[1.04px] text-ba-gold uppercase'>
              Provincial budget, {currentYear.year}
            </p>
            <p className='text-[38px] leading-tight font-extrabold tracking-[-0.76px] text-white md:text-[48px] md:tracking-[-0.96px]'>
              {headlineTotal !== undefined
                ? formatPesoWords(headlineTotal)
                : 'Not listed yet'}
            </p>
            <p className='text-[15px] leading-[22px] text-ba-notice-text'>
              Total for the{' '}
              {currentYear.status === 'current' ? 'current year' : 'year'}, from
              the Annual Budget Report.
            </p>
            <Link
              to='/transparency/budget'
              className='mt-auto inline-flex items-center gap-1.5 pt-6 text-[15px] font-semibold text-ba-gold hover:underline'
            >
              Open the budget
              <ArrowRightIcon className='size-4' aria-hidden='true' />
            </Link>
          </div>

          <div className='flex flex-col gap-4 rounded-[20px] border border-ba-line bg-white p-5 md:p-7'>
            <h2 className='text-[17px] font-bold text-ba-ink md:text-[18px]'>
              Where the money came from in {latestActual?.year}
            </h2>
            {income && received ? (
              <>
                <p className='-mt-1 text-[14px] text-ba-muted'>
                  {formatPesoWords(received)} received (actual).
                </p>
                <Breakdown
                  total={received}
                  items={[
                    {
                      label: 'National Tax Allotment',
                      value: income.nationalTaxAllotment,
                    },
                    {
                      label: 'Local taxes, fees and income',
                      value: income.totalLocalSources,
                    },
                  ]}
                />
                <p className='text-[12px] text-ba-faint'>
                  Source: Annual Budget Report FY 2026 (income,{' '}
                  {latestActual?.year} actual).
                </p>
              </>
            ) : (
              <p className='text-[14px] text-ba-muted'>
                No closed-year income has been published yet.
              </p>
            )}
          </div>
        </section>

        {/* Tools */}
        <section
          aria-label='Transparency tools'
          className='grid gap-4 md:grid-cols-3 md:gap-5'
        >
          {tools.map(tool => (
            <ToolCard key={tool.href} tool={tool} />
          ))}
        </section>

        <ReportIssue />

        <DataSources className='pt-1 md:pt-2' />
      </div>
    </>
  );
}
