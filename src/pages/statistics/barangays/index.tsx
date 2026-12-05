import { lazy, Suspense } from 'react';
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { ArrowLeftIcon, DownloadIcon, SearchIcon } from 'lucide-react';
import {
  Panel,
  RankedBars,
  SourceBox,
  StatTile,
} from '@/components/data-display/DataBlocks';
import { downloadCsv } from '@/components/data-display/dataFormat';
import { SEO } from '@/components/layout/SEO';
import { ArrowLink, buttonSecondary } from '@/components/site';
import { StatisticsHead } from '../components/StatisticsHead';
import {
  type Barangay,
  barangays,
  basePath,
  byCode,
  csvRows,
  filterBarangays,
  municipalities,
  years,
} from './barangays';

const BoundaryMap = lazy(() => import('./BoundaryMap'));
const control =
  'w-full min-w-0 rounded-xl border border-ba-line bg-ba-surface px-3 py-3 text-base text-ba-ink focus-visible:outline-ba-blue';
const number = (value: number) => value.toLocaleString('en-PH');
const percent = (value: number) =>
  (value > 0 ? '+' : '') + (value * 100).toFixed(1) + '%';

function Sources() {
  return (
    <SourceBox>
      Population counts from the Philippine Statistics Authority’s 2010, 2015,
      2020 and 2024 censuses. Urban and rural classifications follow the{' '}
      <a
        className='font-semibold text-ba-blue underline'
        href='https://psa.gov.ph/classification/psgc'
      >
        third-quarter 2026 PSGC
      </a>
      . Older town pages may show earlier classifications.{' '}
      <a
        className='font-semibold text-ba-blue underline'
        href='https://psa.gov.ph/classification/psgc/citimuni/0600400000'
      >
        See Aklan totals
      </a>
      .
    </SourceBox>
  );
}

/** @param props.rows - Matching barangays whose boundaries should be visible. */
function MapPanel({ rows }: { rows: Barangay[] }) {
  return (
    <Suspense fallback={<p role='status'>Loading boundaries…</p>}>
      <BoundaryMap rows={rows} />
    </Suspense>
  );
}

/** @param props.rows - Records in the visible sort order. */
function Download({ rows }: { rows: Barangay[] }) {
  return (
    <button
      className={buttonSecondary}
      type='button'
      disabled={!rows.length}
      onClick={() => downloadCsv('aklan-barangays.csv', csvRows(rows))}
    >
      <DownloadIcon className='size-4' aria-hidden />
      Download CSV
    </button>
  );
}

/** @param props.place - Census record matched to the exact PSGC in the URL. */
function Profile({ place: b }: { place: Barangay }) {
  const { state } = useLocation();
  const navigate = useNavigate();
  const title = b.name + ', ' + b.municipality;
  const description = `${b.classification} barangay in Aklan · PSGC ${b.code}`;
  return (
    <>
      <SEO title={title + ' | Barangay profile'} description={description} />
      <StatisticsHead
        crumb='Barangay profile'
        title={title}
        description={description}
        actions={
          <>
            <button
              type='button'
              className={buttonSecondary}
              aria-label='Back to barangays'
              onClick={() => {
                if (state?.fromBarangays) navigate(-1);
                else navigate(basePath, { replace: true });
              }}
            >
              <ArrowLeftIcon className='size-4' aria-hidden />
              Back
            </button>
            <Download rows={[b]} />
          </>
        }
      />
      <div className='ba-container flex flex-col gap-5'>
        <section
          aria-label='Barangay statistics'
          className='grid gap-3 sm:grid-cols-3'
        >
          <StatTile
            label='Population in 2024'
            value={number(b.population[2024])}
            note={b.classification + ' barangay'}
          />
          <StatTile
            label='Change since 2020'
            value={percent(b.change)}
            note={number(b.population[2020]) + ' residents in 2020'}
          />
          <StatTile
            label={'Population rank in ' + b.municipality}
            value={`#${b.rank} of ${b.townSize}`}
            note='Based on 2024 population'
          />
        </section>
        <div className='grid items-start gap-5 lg:grid-cols-2'>
          <div className='flex min-w-0 flex-col gap-5'>
            <Panel
              title='Population by census'
              footnote='Change is measured from the previous census shown, without annualizing.'
            >
              <RankedBars
                labelWidth='w-10'
                rows={years.map((year, i) => ({
                  key: String(year),
                  label: year,
                  value: b.population[year],
                  display: number(b.population[year]),
                  highlight: year === 2024,
                  aside: i
                    ? percent(
                        (b.population[year] - b.population[years[i - 1]]) /
                          b.population[years[i - 1]]
                      )
                    : '—',
                }))}
              />
            </Panel>
            <Panel title={'Explore ' + b.municipality}>
              <ArrowLink to={basePath + '?town=' + b.town}>
                All barangays in {b.municipality}
              </ArrowLink>
              <ArrowLink to={'/government/municipalities/' + b.town}>
                Town hall and officials
              </ArrowLink>
              <a
                className='text-sm font-semibold text-ba-blue underline'
                href={
                  'https://psa.gov.ph/classification/psgc/barangays/' +
                  b.code.slice(0, 7) +
                  '000'
                }
              >
                View the PSA municipality table
              </a>
            </Panel>
          </div>
          <MapPanel rows={[b]} />
        </div>
        <Sources />
      </div>
    </>
  );
}

function Directory() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const town =
    municipalities.find(m => m.slug === params.get('town'))?.slug ?? '';
  const type = ['Urban', 'Rural'].find(t => t === params.get('type')) ?? '';
  const sort = params.get('sort');
  const order = sort === 'name' || sort === 'growth' ? sort : 'population';
  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }
  const rows = filterBarangays(q, town, type).sort((a, b) => {
    const diff =
      order === 'growth'
        ? b.change - a.change
        : order === 'population'
          ? b.population[2024] - a.population[2024]
          : 0;
    return (
      diff ||
      a.name.localeCompare(b.name) ||
      a.municipality.localeCompare(b.municipality)
    );
  });
  const total = rows.reduce((n, b) => n + b.population[2024], 0);
  const urban = rows.filter(b => b.classification === 'Urban').length;
  const description =
    'Find a barangay by name, town or Philippine Standard Geographic Code (PSGC).';
  return (
    <>
      <SEO title='Barangays of Aklan' description={description} />
      <StatisticsHead
        crumb='Barangays'
        title='Barangays of Aklan'
        description={description}
        actions={<Download rows={rows} />}
      />
      <div className='ba-container flex flex-col gap-5'>
        <section
          aria-label='Filter barangays'
          className='grid grid-cols-2 gap-3 lg:grid-cols-[2fr_1fr_1fr_1fr]'
        >
          <label className='relative col-span-2 min-w-0 lg:col-span-1'>
            <span className='sr-only'>Search barangays</span>
            <SearchIcon
              aria-hidden
              className='absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ba-muted'
            />
            <input
              className={control + ' pl-11'}
              type='search'
              placeholder='Name, town or PSGC'
              value={q}
              onChange={e => update('q', e.target.value)}
            />
          </label>
          <select
            className={control}
            aria-label='Municipality'
            value={town}
            onChange={e => update('town', e.target.value)}
          >
            <option value=''>All towns</option>
            {municipalities.map(m => (
              <option key={m.slug} value={m.slug}>
                {m.name}
              </option>
            ))}
          </select>
          <select
            className={control}
            aria-label='Classification'
            value={type}
            onChange={e => update('type', e.target.value)}
          >
            <option value=''>Urban &amp; rural</option>
            <option>Urban</option>
            <option>Rural</option>
          </select>
          <select
            className={control + ' col-span-2 lg:col-span-1'}
            aria-label='Sort barangays'
            value={order}
            onChange={e => update('sort', e.target.value)}
          >
            <option value='population'>Most residents</option>
            <option value='growth'>Highest growth</option>
            <option value='name'>Name A–Z</option>
          </select>
        </section>
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <p role='status' className='text-sm text-ba-muted'>
            <strong className='text-ba-ink'>
              {rows.length} of {barangays.length} barangays
            </strong>{' '}
            · {number(total)} residents in 2024 · {urban} urban ·{' '}
            {rows.length - urban} rural
          </p>
          {params.size > 0 && (
            <button
              type='button'
              className='py-2 text-sm font-semibold text-ba-blue'
              onClick={() => setParams({}, { replace: true })}
            >
              Clear filters
            </button>
          )}
        </div>
        {rows.length ? (
          <div className='grid min-w-0 gap-5 lg:grid-cols-[1fr_1.15fr]'>
            <Panel
              title='Barangays'
              action={
                <span className='text-xs text-ba-muted'>
                  2024 population · change since 2020
                </span>
              }
            >
              <ul
                key={params.toString()}
                className='max-h-[480px] divide-y divide-ba-line overflow-y-auto'
                aria-label='Barangay results'
              >
                {rows.map(b => (
                  <li key={b.code}>
                    <Link
                      className='flex items-center justify-between gap-2 rounded-xl px-2 py-3 text-sm hover:bg-ba-blue-weak focus-visible:outline-offset-[-2px]'
                      to={basePath + '/' + b.code}
                      state={{ fromBarangays: true }}
                    >
                      <span className='flex min-w-0 flex-col gap-1'>
                        <strong className='text-base text-ba-blue'>
                          {b.name}
                        </strong>
                        <span className='text-ba-muted'>
                          {b.municipality} · {b.classification}
                        </span>
                      </span>
                      <span className='flex shrink-0 flex-col gap-1 text-right tabular-nums'>
                        <strong className='text-base text-ba-ink'>
                          {number(b.population[2024])}
                        </strong>
                        <span className='text-ba-muted'>
                          {percent(b.change)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
            <MapPanel rows={rows} />
          </div>
        ) : (
          <Panel title='No matching barangays'>
            <p>Try a different name, town or classification.</p>
          </Panel>
        )}
        <Sources />
      </div>
    </>
  );
}

/** Resolve exact PSGCs only. A mistyped link should never show a different barangay. */
export default function BarangayExplorer() {
  const { code } = useParams();
  if (!code) return <Directory />;
  const place = byCode.get(code);
  if (place) return <Profile place={place} />;
  return (
    <div className='ba-container py-12'>
      <SEO title='Barangay not found' noIndex />
      <h1 className='mb-4 text-2xl font-bold text-ba-ink'>
        Barangay not found
      </h1>
      <ArrowLink to={basePath}>Browse all barangays</ArrowLink>
    </div>
  );
}
