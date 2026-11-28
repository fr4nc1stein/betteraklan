import { useEffect, useState } from 'react';

import {
  AlertCircleIcon,
  BarChart3Icon,
  Building2Icon,
  DownloadIcon,
  ExternalLinkIcon,
  SearchIcon,
} from 'lucide-react';

import { IconTile, buttonSecondary } from '@/components/site';
import { SourceBox, StatTile } from '@/components/data-display/DataBlocks';
import {
  downloadCsv,
  formatPesoWords,
} from '@/components/data-display/dataFormat';

import AnnualProcurementPlan from '@/pages/transparency/components/AnnualProcurementPlan';
import {
  LoadMore,
  ReportIssue,
  SearchField,
  StatusPill,
  TransparencyHead,
} from '@/pages/transparency/components/TransparencyBlocks';

import { formatPesoAdaptive } from '@/lib/format';
import { config } from '@/lib/lguConfig';
import { lguLabels } from '@/lib/lguLabels';
import { INDICES, PhilgepsDoc, client } from '@/lib/meilisearch';

interface AggregateStats {
  count: number;
  total: number;
}

const PAGE_SIZE = 20;
const ORG_NAME = config.transparency.procurement.organizationName;
const ORG_FILTER = `organization_name = "${ORG_NAME}"`;
const orgDashboardUrl = `${config.transparency.procurement.externalDashboard}${encodeURIComponent(ORG_NAME)}`;

const statusTone = (status?: string) => {
  switch (status) {
    case 'Awarded':
      return 'green' as const;
    case 'Failed':
    case 'Cancelled':
    case 'Disapproved':
    case 'Declined':
      return 'red' as const;
    case 'Pending':
    case 'Under Review':
    case 'Published':
      return 'amber' as const;
    default:
      return 'grey' as const;
  }
};

const formatDate = (dateStr?: string) =>
  dateStr
    ? new Date(dateStr).toLocaleDateString('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '—';

export default function ProcurementPage() {
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [results, setResults] = useState<PhilgepsDoc[]>([]);
  const [totalHits, setTotalHits] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [orgStats, setOrgStats] = useState<AggregateStats | null>(null);
  const [summary, setSummary] = useState<{
    count: number;
    total: number;
    categories: number;
  } | null>(null);
  const [summaryState, setSummaryState] = useState<
    'loading' | 'ready' | 'unavailable'
  >('loading');

  // Start again from the top when the search changes.
  useEffect(() => setLimit(PAGE_SIZE), [query]);

  // Precomputed totals for the whole organisation (fast, once).
  useEffect(() => {
    client
      .index(INDICES.PHILGEPS_ORGS)
      .search(ORG_NAME, { limit: 1 })
      .then(res => {
        if (res.hits.length > 0)
          setOrgStats(res.hits[0] as unknown as AggregateStats);
      })
      .catch(() => setOrgStats(null));
  }, []);

  // Summary of the current search (value, categories).
  useEffect(() => {
    setSummaryState('loading');
    const timer = setTimeout(() => {
      client
        .index(INDICES.PHILGEPS)
        .search(query, {
          filter: ORG_FILTER,
          attributesToRetrieve: ['contract_amount', 'business_category'],
          limit: 5000,
        })
        .then(res => {
          const hits = res.hits as Partial<PhilgepsDoc>[];
          setSummary({
            count: hits.length,
            total: hits.reduce((s, h) => s + Number(h.contract_amount || 0), 0),
            categories: new Set(
              hits.map(h => h.business_category).filter(Boolean)
            ).size,
          });
          setSummaryState('ready');
        })
        .catch(() => {
          setSummary(null);
          setSummaryState('unavailable');
        });
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  // The list itself: newest awards first, grown with "Load more".
  useEffect(() => {
    const timer = setTimeout(
      async () => {
        setLoading(true);
        setError(false);
        try {
          const res = await client.index(INDICES.PHILGEPS).search(query, {
            filter: ORG_FILTER,
            sort: ['award_date:desc'],
            limit,
            offset: 0,
          });
          setResults(res.hits as unknown as PhilgepsDoc[]);
          setTotalHits(res.estimatedTotalHits ?? res.hits.length);
        } catch (err) {
          console.error('Search error:', err);
          setError(true);
        } finally {
          setLoading(false);
        }
      },
      limit === PAGE_SIZE ? 400 : 0
    );
    return () => clearTimeout(timer);
  }, [query, limit]);

  const useOrgTotals = !query && orgStats;
  const totalValue = useOrgTotals ? orgStats.total : summary?.total;
  const totalCount = useOrgTotals ? orgStats.count : summary?.count;
  const average =
    totalValue !== undefined && totalCount
      ? totalValue / totalCount
      : undefined;

  const tileStatus = summaryState === 'ready' ? undefined : summaryState;

  const handleDownload = () =>
    downloadCsv('aklan-philgeps-awards.csv', [
      ['Reference', 'Title', 'Awardee', 'Category', 'Amount', 'Date', 'Status'],
      ...results.map(r => [
        r.reference_id,
        r.notice_title,
        r.awardee_name,
        r.business_category,
        r.contract_amount,
        r.award_date,
        r.award_status,
      ]),
    ]);

  return (
    <>
      <TransparencyHead
        crumbs={[{ label: 'Procurement' }]}
        title='Bids and contracts'
        description={`Contracts the ${lguLabels.fullName} has awarded on PhilGEPS, and what each office plans to buy.`}
        actions={
          <button
            type='button'
            onClick={handleDownload}
            disabled={results.length === 0}
            className={`${buttonSecondary} disabled:opacity-50`}
          >
            <DownloadIcon className='size-[18px]' aria-hidden='true' />
            Download list (CSV)
          </button>
        }
      />

      <div className='ba-container flex flex-col gap-5 md:gap-6'>
        <section
          aria-label='Headline numbers'
          className='grid grid-cols-2 gap-3 pt-1 md:gap-5 lg:grid-cols-4'
        >
          <StatTile
            status={tileStatus}
            label='Value of awarded contracts'
            value={
              totalValue !== undefined ? formatPesoWords(totalValue) : undefined
            }
            note={query ? `Matching “${query}”` : 'All years on PhilGEPS'}
          />
          <StatTile
            status={tileStatus}
            label='Contracts'
            value={totalCount?.toLocaleString()}
            note='Awards listed on PhilGEPS'
          />
          <StatTile
            status={tileStatus}
            label='Average contract'
            value={average !== undefined ? formatPesoWords(average) : undefined}
            note='Total value divided by the number of contracts'
          />
          <StatTile
            status={tileStatus}
            label='Kinds of purchase'
            value={summary?.categories.toLocaleString()}
            note='Business categories, e.g. construction, supplies'
          />
        </section>

        {/* Awarded contracts */}
        <section
          aria-labelledby='awards-title'
          className='overflow-hidden rounded-[18px] border border-ba-line bg-white'
        >
          <div className='flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between md:p-6'>
            <div>
              <h2
                id='awards-title'
                className='text-[16px] font-bold text-ba-ink md:text-[17px]'
              >
                Awarded contracts
              </h2>
              <p className='mt-1 text-[13px] text-ba-muted'>
                Newest first, from the PhilGEPS award notices.
              </p>
            </div>
            <SearchField
              value={query}
              onChange={setQuery}
              label='Search contracts'
              placeholder='Search title, supplier or category'
              className='md:w-80'
            />
          </div>

          {error ? (
            <div className='flex flex-col items-center gap-2 border-t border-ba-line px-6 py-12 text-center'>
              <AlertCircleIcon
                className='size-6 text-ba-faint'
                aria-hidden='true'
              />
              <p className='font-semibold text-ba-ink'>
                Contracts can’t be loaded right now
              </p>
              <p className='text-[14px] text-ba-muted'>
                Try again later, or open the{' '}
                <a
                  href={orgDashboardUrl}
                  target='_blank'
                  rel='noreferrer'
                  className='font-semibold text-ba-blue hover:underline'
                >
                  BetterGov dashboard
                </a>
                .
              </p>
            </div>
          ) : loading && results.length === 0 ? (
            <div className='flex flex-col gap-2 border-t border-ba-line p-4 md:p-6'>
              {[1, 2, 3, 4, 5].map(i => (
                <div
                  key={i}
                  className='h-14 animate-pulse rounded-xl bg-ba-surface'
                />
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className='flex flex-col items-center gap-2 border-t border-ba-line px-6 py-12 text-center'>
              <SearchIcon className='size-6 text-ba-faint' aria-hidden='true' />
              <p className='font-semibold text-ba-ink'>No contracts found</p>
              <p className='text-[14px] text-ba-muted'>
                Try a shorter or different search.
              </p>
            </div>
          ) : (
            <>
              <div className='overflow-x-auto border-t border-ba-line'>
                <table className='w-full text-left text-[14px]'>
                  <thead className='bg-ba-surface text-[12px] font-semibold text-ba-muted'>
                    <tr>
                      <th scope='col' className='px-4 py-3 md:px-6'>
                        Contract
                      </th>
                      <th scope='col' className='px-4 py-3 text-right md:px-6'>
                        Amount
                      </th>
                      <th
                        scope='col'
                        className='hidden px-4 py-3 md:table-cell md:px-6'
                      >
                        Awarded
                      </th>
                      <th
                        scope='col'
                        className='hidden px-4 py-3 sm:table-cell md:px-6'
                      >
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className='divide-y divide-ba-line'>
                    {results.map(row => (
                      <tr
                        key={row.id}
                        className='align-top hover:bg-ba-surface/60'
                      >
                        <td className='px-4 py-3.5 md:px-6'>
                          <p
                            className='line-clamp-2 font-semibold text-ba-ink'
                            title={row.notice_title}
                          >
                            {row.notice_title}
                          </p>
                          <p className='mt-1 text-[12px] leading-[18px] text-ba-muted'>
                            {row.awardee_name || 'Supplier not listed'}
                            {row.business_category &&
                              ` · ${row.business_category}`}
                            <span className='md:hidden'>
                              {' '}
                              · {formatDate(row.award_date)}
                            </span>
                          </p>
                          <p className='mt-0.5 font-mono text-[11px] text-ba-faint'>
                            Ref. {row.reference_id}
                          </p>
                        </td>
                        <td className='px-4 py-3.5 text-right font-semibold whitespace-nowrap text-ba-ink tabular-nums md:px-6'>
                          {formatPesoAdaptive(row.contract_amount).fullString}
                        </td>
                        <td className='hidden px-4 py-3.5 whitespace-nowrap text-ba-muted md:table-cell md:px-6'>
                          {formatDate(row.award_date)}
                        </td>
                        <td className='hidden px-4 py-3.5 sm:table-cell md:px-6'>
                          <StatusPill tone={statusTone(row.award_status)}>
                            {row.award_status || 'Not listed'}
                          </StatusPill>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <LoadMore
                shown={results.length}
                total={totalHits}
                noun='contracts'
                loading={loading}
                onMore={() => setLimit(l => l + PAGE_SIZE)}
              />
            </>
          )}
        </section>

        {/* Planned purchases (budget plan, not awards) */}
        <AnnualProcurementPlan />

        <div className='grid gap-4 md:grid-cols-2 md:gap-5'>
          {[
            {
              icon: BarChart3Icon,
              title: 'Charts and top suppliers',
              text: `Spending charts, top suppliers and trends for ${lguLabels.name} on the BetterGov Transparency Dashboard.`,
              href: orgDashboardUrl,
              cta: `${lguLabels.name} on BetterGov`,
            },
            {
              icon: Building2Icon,
              title: 'Compare with the whole country',
              text: 'The national procurement database, to compare local spending with other provinces.',
              href: 'https://transparency.bettergov.ph/procurement',
              cta: 'Open the national dashboard',
            },
          ].map(card => (
            <a
              key={card.href}
              href={card.href}
              target='_blank'
              rel='noreferrer'
              className='group flex items-start gap-4 rounded-[18px] border border-ba-line bg-white p-5 transition-colors hover:border-ba-blue-line md:p-6'
            >
              <IconTile icon={card.icon} />
              <span className='flex min-w-0 flex-col gap-1'>
                <span className='text-[17px] font-bold text-ba-ink'>
                  {card.title}
                </span>
                <span className='text-[14px] leading-[21px] text-ba-muted'>
                  {card.text}
                </span>
                <span className='mt-1 inline-flex items-center gap-1.5 text-[15px] font-semibold text-ba-blue group-hover:underline'>
                  {card.cta}
                  <ExternalLinkIcon className='size-4' aria-hidden='true' />
                  <span className='sr-only'>(opens in a new tab)</span>
                </span>
              </span>
            </a>
          ))}
        </div>

        <SourceBox>
          Source: Philippine Government Electronic Procurement System (PhilGEPS)
          award notices for “{ORG_NAME}”, via BetterGov; and the Province’s
          Annual Procurement Plans.
        </SourceBox>

        <ReportIssue
          title='Know about a contract that is missing?'
          text='Tell us the project and where you saw it, and we will check it against PhilGEPS.'
        />
      </div>
    </>
  );
}
