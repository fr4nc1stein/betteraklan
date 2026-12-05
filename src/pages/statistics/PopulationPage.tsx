import { useMemo, useState } from 'react';

import { BarChart3Icon, DownloadIcon, ListIcon } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  TooltipProps,
  XAxis,
  YAxis,
} from 'recharts';

import { buttonSecondary } from '@/components/site';
import {
  Panel,
  RankedBars,
  SegmentedSwitch,
  SourceBox,
  StatTile,
} from '@/components/data-display/DataBlocks';
import {
  BAR_STRONG,
  BAR_WEAK,
  downloadCsv,
} from '@/components/data-display/dataFormat';

import populationData from '@/data/statistics/population.json';

import { StatisticsHead } from './components/StatisticsHead';

interface CensusPoint {
  year: number;
  population: number;
  /** Average growth per year since the previous census, in % */
  rate?: number;
  since?: number;
}

interface Town {
  id: string;
  name: string;
  capital: boolean;
  history: { year: number; population: number }[];
  latest: number;
  previous: number;
  /** Total change between the last two censuses (0.077 = +7.7%) */
  change: number;
}

const cleanName = (name: string) => name.replace(/\s*\(Capital\)\s*/i, '');
const signed = (n: number, digits = 1) =>
  `${n >= 0 ? '+' : '−'}${Math.abs(n).toFixed(digits)}`;

function CensusTooltip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload as CensusPoint;
  return (
    <div className='rounded-lg bg-ba-navy px-2.5 py-2 whitespace-nowrap shadow-[0_4px_6px_rgba(10,23,51,0.2)]'>
      <p className='text-[11px] text-ba-notice-text'>{p.year} census</p>
      <p className='text-[13px] font-bold text-white'>
        {p.population.toLocaleString()} people
      </p>
      {p.rate !== undefined && (
        <p className='text-[11px] text-ba-notice-text'>
          {signed(p.rate, 2)}% a year since {p.since}
        </p>
      )}
    </div>
  );
}

export default function PopulationPage() {
  const { municipality, barangays } = populationData;
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const [townMode, setTownMode] = useState<'population' | 'change'>(
    'population'
  );

  const history = useMemo<CensusPoint[]>(
    () =>
      municipality.history.map((h, i, all) => {
        const prev = all[i - 1];
        const rate = prev
          ? municipality.growthRates.find(
              r => r.period === `${prev.year}-${h.year}`
            )?.rate
          : undefined;
        return { ...h, rate, since: prev?.year };
      }),
    [municipality]
  );

  const latest = history[history.length - 1];
  const previous = history[history.length - 2];
  const latestRate = latest.rate;
  const previousRate = previous.rate;

  const towns = useMemo<Town[]>(
    () =>
      barangays.map(b => {
        const l = b.history[b.history.length - 1].population;
        const p = b.history[b.history.length - 2].population;
        return {
          id: b.id,
          name: cleanName(b.name),
          capital: /capital/i.test(b.name),
          history: b.history,
          latest: l,
          previous: p,
          change: (l - p) / p,
        };
      }),
    [barangays]
  );

  const byPopulation = [...towns].sort((a, b) => b.latest - a.latest);
  const byChange = [...towns].sort((a, b) => b.change - a.change);
  const largest = byPopulation[0];
  const fastest = byChange[0];

  const yMax = Math.ceil((latest.population * 1.05) / 100_000) * 100_000;
  const yTicks = Array.from(
    { length: Math.floor(yMax / 200_000) + 1 },
    (_, i) => i * 200_000
  ).filter(t => t < yMax);

  const handleDownload = () => {
    const years = municipality.history.map(h => h.year);
    downloadCsv(`aklan-population-${years[0]}-${latest.year}.csv`, [
      [
        'Area',
        ...years.map(String),
        `Change ${previous.year}-${latest.year} (%)`,
      ],
      [
        'Province of Aklan',
        ...municipality.history.map(h => h.population),
        (
          ((latest.population - previous.population) / previous.population) *
          100
        ).toFixed(2),
      ],
      ...byPopulation.map(t => [
        t.name,
        ...years.map(y => t.history.find(h => h.year === y)?.population ?? ''),
        (t.change * 100).toFixed(2),
      ]),
    ]);
  };

  const townRows = (townMode === 'population' ? byPopulation : byChange).map(
    t => ({
      key: t.id,
      label: t.name,
      value: townMode === 'population' ? t.latest : t.change,
      display:
        townMode === 'population'
          ? t.latest.toLocaleString()
          : `${signed(t.change * 100)}%`,
      aside:
        townMode === 'population'
          ? `${signed(t.change * 100)}%`
          : `${t.latest - t.previous >= 0 ? '+' : '−'}${Math.abs(
              t.latest - t.previous
            ).toLocaleString()}`,
      highlight: t.capital,
    })
  );

  return (
    <>
      <StatisticsHead
        crumb='Population'
        title='Population of Aklan'
        description={`From the ${latest.year} Census of Population by the Philippine Statistics Authority (PSA).`}
        actions={
          <button
            type='button'
            onClick={handleDownload}
            className={buttonSecondary}
          >
            <DownloadIcon className='size-[18px]' aria-hidden='true' />
            Download data (CSV)
          </button>
        }
      />

      <div className='ba-container flex flex-col gap-5 md:gap-6'>
        {/* Headline numbers, each with what it means */}
        <section
          aria-label='Headline numbers'
          className='grid grid-cols-2 gap-3 pt-1 md:gap-5 lg:grid-cols-4'
        >
          <StatTile
            label={`People in Aklan (${latest.year})`}
            value={latest.population.toLocaleString()}
            note={`${(latest.population - previous.population).toLocaleString()} more than in ${previous.year}`}
          />
          <StatTile
            label={`Growth per year, ${previous.year}–${latest.year}`}
            value={latestRate !== undefined ? `${latestRate}%` : undefined}
            note={
              latestRate !== undefined && previousRate !== undefined
                ? `${latestRate < previousRate ? 'Slower' : 'Faster'} than ${previousRate}% a year in ${previous.since}–${previous.year}`
                : undefined
            }
          />
          <StatTile
            label='Largest town'
            value={largest.name}
            note={`${largest.latest.toLocaleString()} people, about ${Math.round(
              (largest.latest / latest.population) * 100
            )}% of Aklan`}
          />
          <StatTile
            label={`Fastest growing since ${previous.year}`}
            value={fastest.name}
            note={`${signed(fastest.change * 100)}%, now ${fastest.latest.toLocaleString()} people`}
          />
        </section>

        {/* Charts */}
        <div className='grid gap-5 lg:grid-cols-[480px_minmax(0,1fr)]'>
          <Panel
            title={`Aklan population, ${history[0].year}–${latest.year}`}
            action={
              <button
                type='button'
                onClick={() =>
                  setView(v => (v === 'chart' ? 'table' : 'chart'))
                }
                className='inline-flex items-center gap-1.5 text-[13px] font-semibold text-ba-blue hover:underline'
                aria-pressed={view === 'table'}
              >
                {view === 'chart' ? 'View as table' : 'View as chart'}
                {view === 'chart' ? (
                  <ListIcon className='size-[15px]' aria-hidden='true' />
                ) : (
                  <BarChart3Icon className='size-[15px]' aria-hidden='true' />
                )}
              </button>
            }
            footnote={
              latestRate !== undefined && previousRate !== undefined
                ? `Growth ${latestRate < previousRate ? 'slowed' : 'rose'} to ${latestRate}% a year in ${previous.year}–${latest.year}, from ${previousRate}% in ${previous.since}–${previous.year}.${view === 'chart' ? ' Hover a bar for details.' : ''}`
                : undefined
            }
          >
            {view === 'chart' ? (
              <div
                className='h-[280px] md:h-[328px]'
                role='img'
                aria-label={`Column chart of Aklan's population: ${history
                  .map(h => `${h.year}: ${h.population.toLocaleString()}`)
                  .join(', ')}`}
              >
                <ResponsiveContainer width='100%' height='100%'>
                  <BarChart
                    data={history}
                    margin={{ top: 22, right: 0, bottom: 0, left: 0 }}
                    barCategoryGap='26%'
                  >
                    <CartesianGrid vertical={false} stroke='#eef1f5' />
                    <XAxis
                      dataKey='year'
                      axisLine={{ stroke: '#c9d0da' }}
                      tickLine={false}
                      tick={{ fontSize: 12, fontWeight: 500, fill: '#5b6474' }}
                      dy={4}
                    />
                    <YAxis
                      width={40}
                      axisLine={false}
                      tickLine={false}
                      domain={[0, yMax]}
                      ticks={yTicks}
                      tickFormatter={(v: number) =>
                        v === 0 ? '0' : `${v / 1000}k`
                      }
                      tick={{ fontSize: 11, fill: '#667085' }}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(11, 92, 219, 0.06)' }}
                      content={<CensusTooltip />}
                    />
                    <Bar
                      dataKey='population'
                      radius={[4, 4, 0, 0]}
                      maxBarSize={56}
                      isAnimationActive={false}
                    >
                      {history.map((p, i) => (
                        <Cell
                          key={p.year}
                          fill={
                            i === history.length - 1 ? BAR_STRONG : BAR_WEAK
                          }
                        />
                      ))}
                      <LabelList
                        dataKey='population'
                        position='top'
                        offset={8}
                        formatter={(v: number) => v.toLocaleString()}
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          fill: '#0f172a',
                        }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className='overflow-x-auto'>
                <table className='w-full text-left text-[14px]'>
                  <caption className='sr-only'>
                    Aklan population by census year
                  </caption>
                  <thead>
                    <tr className='border-b border-ba-line text-[12px] font-semibold text-ba-muted'>
                      <th scope='col' className='py-2 pr-4'>
                        Census
                      </th>
                      <th scope='col' className='py-2 pr-4 text-right'>
                        People
                      </th>
                      <th scope='col' className='py-2 text-right'>
                        Growth per year
                      </th>
                    </tr>
                  </thead>
                  <tbody className='divide-y divide-ba-line'>
                    {history.map(h => (
                      <tr key={h.year}>
                        <th
                          scope='row'
                          className='py-2.5 pr-4 font-medium text-ba-body'
                        >
                          {h.year}
                        </th>
                        <td className='py-2.5 pr-4 text-right font-semibold text-ba-ink tabular-nums'>
                          {h.population.toLocaleString()}
                        </td>
                        <td className='py-2.5 text-right text-ba-muted tabular-nums'>
                          {h.rate !== undefined
                            ? `${signed(h.rate, 2)}% since ${h.since}`
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <Panel
            title={`People by town, ${latest.year}`}
            action={
              <SegmentedSwitch
                label='Sort towns by'
                value={townMode}
                onChange={setTownMode}
                options={[
                  { value: 'population', label: 'Population' },
                  {
                    value: 'change',
                    label: `Change since ${previous.year}`,
                  },
                ]}
              />
            }
            footnote={`Change is the total from the ${previous.year} to the ${latest.year} census. ${
              towns.find(t => t.capital)?.name ?? 'The capital'
            } is highlighted as the capital.`}
            className='gap-2.5'
          >
            <RankedBars rows={townRows} className='pt-1.5' />
          </Panel>
        </div>

        <SourceBox>
          Source: Philippine Statistics Authority, {previous.year} and{' '}
          {latest.year} Census of Population. The {latest.year} count was
          declared official by Proclamation No. 973 on July 11, 2025.
        </SourceBox>
      </div>
    </>
  );
}
