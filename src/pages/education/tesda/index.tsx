import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ChevronRightIcon, DownloadIcon, TruckIcon } from 'lucide-react';
import { Panel } from '@/components/data-display/DataBlocks';
import { exportListings } from './exportListings';
import { SEO } from '@/components/layout/SEO';
import { SearchField } from '@/components/search';
import { buttonSecondary, PageHead } from '@/components/site';
import { Provider } from './Provider';
import { ProgramStats } from './ProgramStats';
import { RegistryNote } from './RegistryNote';
import { filterPrograms, finder, levels, towns } from './training';

const pageSize = 20;

/** Browse a dated registry snapshot. All filters live in the shareable URL. */
export default function TrainingFinder() {
  const { provider } = useParams();
  const [params, setParams] = useSearchParams();
  if (provider) return <Provider slug={provider} />;
  const rows = filterPrograms(params);
  const pages = Number(params.get('pages'));
  const limit =
    Number.isSafeInteger(pages) && pages > 0 ? pages * pageSize : pageSize;
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    next.delete('pages');
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const title = 'TESDA skills and training';
  const description =
    'Find registered training programs in Aklan and contact providers about the next intake.';
  const count = new Set(rows.map(p => p.slug)).size;
  return (
    <>
      <SEO title={title} description={description} />
      <PageHead
        title={title}
        description={description}
        breadcrumbs={[
          { label: 'Services', href: '/services' },
          { label: 'TESDA training' },
        ]}
      >
        <SearchField
          label='Search programs or providers'
          placeholder='Course, provider or town'
          value={params.get('q') ?? ''}
          onChange={value => update('q', value)}
          onSubmit={() => document.getElementById('result-count')?.focus()}
        />
        <div className='mt-4 flex flex-wrap items-center gap-3 text-sm font-medium text-ba-body'>
          {(
            [
              ['town', 'All municipalities', towns],
              ['level', 'All qualifications', levels],
            ] as const
          ).map(([key, label, options]) => (
            <select
              key={key}
              aria-label={key === 'town' ? 'Municipality' : 'Qualification'}
              className='min-h-11 rounded-[10px] border border-ba-line bg-ba-surface px-3'
              value={params.get(key) ?? ''}
              onChange={event => update(key, event.target.value)}
            >
              <option value=''>{label}</option>
              {options.map(item => (
                <option key={item}>{item}</option>
              ))}
            </select>
          ))}
          <label className='inline-flex min-h-11 items-center gap-2'>
            <input
              type='checkbox'
              className='size-4 accent-ba-blue'
              checked={params.get('mobile') === '1'}
              onChange={e => update('mobile', e.target.checked ? '1' : '')}
            />
            Mobile training only
          </label>
          {params.size > 0 && (
            <button
              type='button'
              className='min-h-11 font-semibold text-ba-blue hover:underline'
              onClick={() => setParams({}, { replace: true })}
            >
              Clear filters
            </button>
          )}
        </div>
      </PageHead>
      <div className='ba-container flex flex-col gap-5 pb-12'>
        <RegistryNote />
        {rows.length > 0 && (
          <button
            className='self-start text-sm font-semibold text-ba-blue hover:underline lg:hidden'
            onClick={() =>
              document.getElementById('program-chart')?.scrollIntoView()
            }
          >
            View program chart
          </button>
        )}
        <div className='grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]'>
          <Panel
            id='results'
            title={
              <span
                tabIndex={-1}
                id='result-count'
                className='scroll-mt-32'
                aria-live='polite'
              >
                {rows.length} {rows.length === 1 ? 'listing' : 'listings'} ·{' '}
                {count} {count === 1 ? 'provider' : 'providers'}
              </span>
            }
            action={
              rows.length > 0 && (
                <button
                  type='button'
                  className={buttonSecondary}
                  onClick={() => exportListings(rows)}
                >
                  <DownloadIcon size={16} aria-hidden />
                  Download CSV
                </button>
              )
            }
          >
            {rows.length === 0 ? (
              <p className='text-ba-muted'>
                No matching programs. Try another course or clear the filters.
              </p>
            ) : (
              <ul className='divide-y divide-ba-line'>
                {rows.slice(0, limit).map((row, i) => (
                  <li
                    key={i}
                    className='flex flex-col items-start gap-1.5 py-4 first:pt-0'
                  >
                    <h3 className='text-base font-bold text-ba-ink'>
                      {row.course}
                    </h3>
                    <Link
                      to={{
                        pathname: finder + '/' + row.slug,
                        search: params.toString(),
                      }}
                      className='text-sm font-semibold text-ba-blue hover:underline'
                    >
                      {row.name}{' '}
                      <ChevronRightIcon className='inline size-4' aria-hidden />
                    </Link>
                    <div className='flex flex-wrap items-center gap-2 text-sm text-ba-muted'>
                      {row.town}
                      {row.mobile && (
                        <span className='inline-flex items-center gap-1 rounded-full bg-ba-blue-weak px-2 py-1 text-xs font-semibold text-ba-blue'>
                          <TruckIcon size={14} aria-hidden />
                          Mobile training
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {rows.length > limit && (
              <button
                className={buttonSecondary}
                onClick={() => update('pages', String(limit / pageSize + 1))}
              >
                Show more programs
              </button>
            )}
          </Panel>
          {rows.length > 0 && (
            <ProgramStats
              rows={rows}
              select={(key, value) => {
                update(key, value);
                document.getElementById('result-count')?.focus();
              }}
            />
          )}
        </div>
      </div>
    </>
  );
}
