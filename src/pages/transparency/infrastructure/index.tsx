import { useEffect, useMemo, useState } from 'react';

import { Link } from 'react-router-dom';

import {
  AlertCircleIcon,
  BarChart3Icon,
  ExternalLinkIcon,
  HardHatIcon,
  LayersIcon,
  MapPinIcon,
} from 'lucide-react';

import { IconTile, chipClass } from '@/components/site';
import { SourceBox, StatTile } from '@/components/data-display/DataBlocks';
import { formatPesoWords } from '@/components/data-display/dataFormat';

import {
  LoadMore,
  ReportIssue,
  SearchField,
  StatusPill,
  TransparencyHead,
} from '@/pages/transparency/components/TransparencyBlocks';
import { DPWH_PORTAL_URL } from '@/pages/transparency/components/links';

import { formatPesoAdaptive } from '@/lib/format';
import { config } from '@/lib/lguConfig';
import { lguLabels } from '@/lib/lguLabels';
import { DPWHProject, INDICES, client } from '@/lib/meilisearch';

const PAGE_SIZE = 20;

const STATUS_OPTIONS = [
  { label: 'Active', value: 'On-Going' },
  { label: 'Completed', value: 'Completed' },
  { label: 'For procurement', value: 'For Procurement' },
  { label: 'Not yet started', value: 'Not Yet Started' },
  { label: 'Terminated', value: 'Terminated' },
];

const statusOf = (p: DPWHProject) =>
  p.status || (p.progress >= 100 ? 'Completed' : 'On-Going');

const statusTone = (status: string) => {
  switch (status) {
    case 'Completed':
      return 'green' as const;
    case 'On-Going':
      return 'blue' as const;
    case 'For Procurement':
      return 'amber' as const;
    case 'Terminated':
      return 'red' as const;
    default:
      return 'grey' as const;
  }
};

const statusLabel = (status: string) =>
  STATUS_OPTIONS.find(o => o.value === status)?.label ?? status;

export default function InfrastructurePage() {
  const dpwhDashboardUrl = useMemo(
    () =>
      `https://transparency.bettergov.ph/dpwh?q=${encodeURIComponent(config.lgu.name)}&regions=${encodeURIComponent(config.lgu.region)}&provinces=${encodeURIComponent(config.lgu.region)}%2C${encodeURIComponent(config.lgu.districtEngineeringOffice || config.lgu.province)}`,
    []
  );

  const bistoProjectsUrl = useMemo(
    () =>
      `https://bisto.ph/projects?search=${encodeURIComponent(config.lgu.name)}&region=${encodeURIComponent(config.lgu.region)}`,
    []
  );

  const [query, setQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [results, setResults] = useState<DPWHProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [shown, setShown] = useState(PAGE_SIZE);

  // Back to the first rows when the filters change
  useEffect(() => setShown(PAGE_SIZE), [query, selectedStatuses]);

  const stats = useMemo(() => {
    if (results.length === 0) return null;
    return {
      totalBudget: results.reduce((s, i) => s + (Number(i.budget) || 0), 0),
      avgProgress:
        results.reduce((s, i) => s + (Number(i.progress) || 0), 0) /
        results.length,
      count: results.length,
      infraYear: Math.max(...results.map(i => Number(i.infraYear) || 0)),
    };
  }, [results]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(false);
      try {
        const index = client.index(INDICES.DPWH);

        const provinceFilter = config.lgu.districtEngineeringOffice
          ? `location.province = "${config.lgu.districtEngineeringOffice}" OR location.province = "${config.lgu.province}"`
          : `location.province = "${config.lgu.province}"`;

        const filterConditions: string[] = [
          `location.region = "${config.lgu.region}"`,
          provinceFilter,
          selectedStatuses.length > 0
            ? `(${selectedStatuses.map(s => `status = "${s}"`).join(' OR ')})`
            : '',
        ].filter(Boolean);

        let searchString = config.transparency.infrastructure.searchString;
        if (query) searchString += ` ${query}`;

        const response = await index.search(searchString, {
          filter: filterConditions.join(' AND '),
          sort: ['infraYear:desc', 'budget:desc'],
          limit: 200,
        });

        const hits = response.hits as unknown as DPWHProject[];
        const targets = config.transparency.infrastructure.exactMatchTargets;
        setResults(
          hits.filter(h => {
            const mun = h.location.municipality?.toLowerCase() || '';
            const desc = h.description?.toLowerCase() || '';
            return targets.some(
              (t: string) => mun.includes(t) || desc.includes(t)
            );
          })
        );
      } catch (err) {
        console.error('Search Error:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchData, 400);
    return () => clearTimeout(timer);
  }, [query, selectedStatuses]);

  const tileStatus = loading
    ? ('loading' as const)
    : error
      ? ('unavailable' as const)
      : undefined;

  const toggleStatus = (value: string) =>
    setSelectedStatuses(prev =>
      prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]
    );

  return (
    <>
      <TransparencyHead
        crumbs={[{ label: 'Infrastructure' }]}
        title='Infrastructure projects'
        description={`National DPWH projects in ${lguLabels.name}: what is being built, for how much, and how far along it is.`}
        actions={
          <a
            href={DPWH_PORTAL_URL}
            target='_blank'
            rel='noreferrer'
            className='inline-flex items-center gap-1.5 text-[15px] font-semibold text-ba-blue hover:underline'
          >
            FY 2027 DPWH portal
            <ExternalLinkIcon className='size-4' aria-hidden='true' />
            <span className='sr-only'>(opens in a new tab)</span>
          </a>
        }
      />

      <div className='ba-container flex flex-col gap-5 md:gap-6'>
        <section
          aria-label='Headline numbers'
          className='grid grid-cols-2 gap-3 pt-1 md:gap-5 lg:grid-cols-4'
        >
          <StatTile
            status={tileStatus}
            label='Total budget'
            value={stats ? formatPesoWords(stats.totalBudget) : undefined}
            note='Projects in the list below'
          />
          <StatTile
            status={tileStatus}
            label='Average progress'
            value={stats ? `${stats.avgProgress.toFixed(1)}%` : undefined}
            note='How complete the projects are, on average'
          />
          <StatTile
            status={tileStatus}
            label='Projects'
            value={stats?.count.toLocaleString()}
            note='Matching your search and filters'
          />
          <StatTile
            status={tileStatus}
            label='Latest fiscal year'
            value={stats?.infraYear || undefined}
            note='Most recent year in the list'
          />
        </section>

        <section
          aria-labelledby='projects-title'
          className='overflow-hidden rounded-[18px] border border-ba-line bg-white'
        >
          <div className='flex flex-col gap-4 p-4 md:p-6'>
            <div className='flex flex-col gap-3 md:flex-row md:items-center md:justify-between'>
              <h2
                id='projects-title'
                className='text-[16px] font-bold text-ba-ink md:text-[17px]'
              >
                Projects{' '}
                {!loading && !error && (
                  <span className='font-medium text-ba-muted'>
                    ({results.length.toLocaleString()})
                  </span>
                )}
              </h2>
              <SearchField
                value={query}
                onChange={setQuery}
                label='Search projects'
                placeholder='Search road, school, town…'
                className='md:w-80'
              />
            </div>
            <div
              role='group'
              aria-label='Filter by status'
              className='-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0'
            >
              <button
                type='button'
                aria-pressed={selectedStatuses.length === 0}
                onClick={() => setSelectedStatuses([])}
                className={chipClass(selectedStatuses.length === 0)}
              >
                All
              </button>
              {STATUS_OPTIONS.map(o => (
                <button
                  key={o.value}
                  type='button'
                  aria-pressed={selectedStatuses.includes(o.value)}
                  onClick={() => toggleStatus(o.value)}
                  className={chipClass(selectedStatuses.includes(o.value))}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className='flex flex-col gap-2 border-t border-ba-line p-4 md:p-6'>
              {[1, 2, 3].map(i => (
                <div
                  key={i}
                  className='h-14 animate-pulse rounded-xl bg-ba-surface'
                />
              ))}
            </div>
          ) : error ? (
            <div className='flex flex-col items-center gap-2 border-t border-ba-line px-6 py-12 text-center'>
              <AlertCircleIcon
                className='size-6 text-ba-faint'
                aria-hidden='true'
              />
              <p className='font-semibold text-ba-ink'>
                Projects can’t be loaded right now
              </p>
              <p className='text-[14px] text-ba-muted'>
                Try again later, or see the projects on the{' '}
                <a
                  href={DPWH_PORTAL_URL}
                  target='_blank'
                  rel='noreferrer'
                  className='font-semibold text-ba-blue hover:underline'
                >
                  DPWH portal
                </a>
                .
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className='flex flex-col items-center gap-2 border-t border-ba-line px-6 py-12 text-center'>
              <HardHatIcon
                className='size-6 text-ba-faint'
                aria-hidden='true'
              />
              <p className='font-semibold text-ba-ink'>No projects found</p>
              <p className='text-[14px] text-ba-muted'>
                Try another search or clear the status filter.
              </p>
            </div>
          ) : (
            <>
              <ul className='divide-y divide-ba-line border-t border-ba-line'>
                {results.slice(0, shown).map(item => {
                  const status = statusOf(item);
                  return (
                    <li key={item.contractId}>
                      <Link
                        to={`/transparency/infrastructure/${item.contractId}`}
                        className='group grid gap-x-6 gap-y-2 px-4 py-4 hover:bg-ba-surface/60 md:grid-cols-[minmax(0,1fr)_150px_140px_120px] md:items-center md:px-6'
                      >
                        <span className='min-w-0'>
                          <span className='line-clamp-2 font-semibold text-ba-ink group-hover:text-ba-blue'>
                            {item.description}
                          </span>
                          <span className='mt-1 flex flex-wrap items-center gap-x-2 text-[12px] text-ba-muted'>
                            <span className='inline-flex items-center gap-1'>
                              <MapPinIcon
                                className='size-3 shrink-0'
                                aria-hidden='true'
                              />
                              {item.location.barangay
                                ? `${item.location.barangay}, `
                                : ''}
                              {item.location.municipality || lguLabels.name}
                            </span>
                            {item.category && <span>· {item.category}</span>}
                            <span className='font-mono text-ba-faint'>
                              · {item.contractId}
                            </span>
                          </span>
                        </span>
                        <span className='text-[15px] font-semibold text-ba-ink tabular-nums md:text-right'>
                          {formatPesoAdaptive(item.budget).fullString}
                        </span>
                        <span className='flex items-center gap-2'>
                          <span className='h-1.5 flex-1 overflow-hidden rounded-full bg-ba-line'>
                            <span
                              className='block h-full rounded-full bg-ba-blue'
                              style={{
                                width: `${Math.min(item.progress, 100)}%`,
                              }}
                            />
                          </span>
                          <span className='w-12 text-right text-[12px] font-semibold text-ba-muted tabular-nums'>
                            {item.progress.toFixed(0)}%
                          </span>
                        </span>
                        <span>
                          <StatusPill tone={statusTone(status)}>
                            {statusLabel(status)}
                          </StatusPill>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <LoadMore
                shown={shown}
                total={results.length}
                noun='projects'
                onMore={() => setShown(s => s + PAGE_SIZE)}
              />
            </>
          )}
        </section>

        <div className='grid gap-4 md:grid-cols-2 md:gap-5'>
          {[
            {
              icon: BarChart3Icon,
              title: 'Charts and comparisons',
              text: 'Budget breakdowns, regional comparisons and contractor records on the BetterGov Transparency Dashboard.',
              href: dpwhDashboardUrl,
              cta: 'Open the dashboard',
            },
            {
              icon: LayersIcon,
              title: 'Check a project yourself',
              text: 'Report issues, upload photos and confirm real progress of projects in your barangay on Bisto.ph.',
              href: bistoProjectsUrl,
              cta: 'Visit Bisto.ph',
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
          Source: DPWH infrastructure project records, via the BetterGov
          transparency index. Locations and progress are as reported by DPWH.
        </SourceBox>

        <ReportIssue />
      </div>
    </>
  );
}
