import { useMemo } from 'react';

import { ExternalLinkIcon } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  TooltipProps,
  XAxis,
  YAxis,
} from 'recharts';

import { buttonSecondary } from '@/components/site';
import {
  Panel,
  SourceBox,
  StatTile,
} from '@/components/data-display/DataBlocks';
import {
  BAR_STRONG,
  BAR_WEAK,
  ordinal,
} from '@/components/data-display/dataFormat';

import cmciData from '@/data/statistics/cmci.json';

import { StatisticsHead } from './components/StatisticsHead';

interface YearPoint {
  year: number;
  score: number;
  rank: number;
}

function YearTooltip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload as YearPoint;
  return (
    <div className='rounded-lg bg-ba-navy px-2.5 py-2 whitespace-nowrap shadow-[0_4px_6px_rgba(10,23,51,0.2)]'>
      <p className='text-[11px] text-ba-notice-text'>CMCI {p.year}</p>
      <p className='text-[13px] font-bold text-white'>
        Score {p.score.toFixed(2)}
      </p>
      <p className='text-[11px] text-ba-notice-text'>
        Ranked {ordinal(p.rank)} among provinces
      </p>
    </div>
  );
}

export default function CompetitivenessPage() {
  const points = useMemo<YearPoint[]>(
    () =>
      cmciData.meta.years
        .map((year, i) => ({
          year,
          score: cmciData.overall_score[i],
          rank: cmciData.rankings[i],
        }))
        .filter(p => typeof p.score === 'number'),
    []
  );

  const latest = points[points.length - 1];
  const previous = points[points.length - 2];
  const best = points.reduce((a, b) => (b.rank < a.rank ? b : a));
  const highest = points.reduce((a, b) => (b.score > a.score ? b : a));
  const pillarsPublished = cmciData.pillars.some(p =>
    p.scores.some(s => s !== null)
  );

  const scoreMax = Math.ceil((highest.score * 1.12) / 10) * 10;
  const rankMax =
    Math.ceil((Math.max(...points.map(p => p.rank)) + 6) / 10) * 10;
  const rankTicks = [
    1,
    ...Array.from({ length: Math.floor(rankMax / 20) }, (_, i) => (i + 1) * 20),
  ];

  return (
    <>
      <StatisticsHead
        crumb='Competitiveness'
        title='Competitiveness of Aklan'
        description={`How Aklan scores in the DTI Cities and Municipalities Competitiveness Index (CMCI), ${points[0].year}–${latest.year}.`}
        actions={
          <a
            href={cmciData.meta.url}
            target='_blank'
            rel='noreferrer'
            className={buttonSecondary}
          >
            <ExternalLinkIcon className='size-[18px]' aria-hidden='true' />
            CMCI profile
          </a>
        }
      />

      <div className='ba-container flex flex-col gap-5 md:gap-6'>
        <section
          aria-label='Headline numbers'
          className='grid grid-cols-2 gap-3 pt-1 md:gap-5 lg:grid-cols-4'
        >
          <StatTile
            label={`Overall score (${latest.year})`}
            value={latest.score.toFixed(2)}
            note={`${latest.score < previous.score ? 'Down' : 'Up'} from ${previous.score.toFixed(2)} in ${previous.year}`}
          />
          <StatTile
            label={`Rank among provinces (${latest.year})`}
            value={ordinal(latest.rank)}
            note={`${ordinal(previous.rank)} in ${previous.year}; a lower number is better`}
          />
          <StatTile
            label='Best rank so far'
            value={ordinal(best.rank)}
            note={`In ${best.year}, with a score of ${best.score.toFixed(2)}`}
          />
          <StatTile
            label='Scores by pillar'
            value={pillarsPublished ? 'Published' : undefined}
            note='DTI does not publish the pillar scores of provinces separately'
          />
        </section>

        <div className='grid items-start gap-5 lg:grid-cols-2'>
          <Panel
            title={`Overall score, ${points[0].year}–${latest.year}`}
            footnote={`Higher is better. The score combines the CMCI pillars, such as ${cmciData.pillars
              .map(p => p.name.toLowerCase())
              .join(', ')
              .replace(/, ([^,]*)$/, ' and $1')}.`}
          >
            <div
              className='h-[260px] md:h-[300px]'
              role='img'
              aria-label={`Column chart of Aklan's CMCI score: ${points
                .map(p => `${p.year}: ${p.score.toFixed(2)}`)
                .join(', ')}`}
            >
              <ResponsiveContainer width='100%' height='100%'>
                <BarChart
                  data={points}
                  margin={{ top: 22, right: 0, bottom: 0, left: 0 }}
                  barCategoryGap='22%'
                >
                  <CartesianGrid vertical={false} stroke='#eef1f5' />
                  <XAxis
                    dataKey='year'
                    axisLine={{ stroke: '#c9d0da' }}
                    tickLine={false}
                    interval={0}
                    tick={{ fontSize: 11, fontWeight: 500, fill: '#5b6474' }}
                    dy={4}
                  />
                  <YAxis
                    width={32}
                    axisLine={false}
                    tickLine={false}
                    domain={[0, scoreMax]}
                    tick={{ fontSize: 11, fill: '#667085' }}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(11, 92, 219, 0.06)' }}
                    content={<YearTooltip />}
                  />
                  <Bar
                    dataKey='score'
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                    isAnimationActive={false}
                  >
                    {points.map((p, i) => (
                      <Cell
                        key={p.year}
                        fill={i === points.length - 1 ? BAR_STRONG : BAR_WEAK}
                      />
                    ))}
                    <LabelList
                      dataKey='score'
                      position='top'
                      offset={6}
                      formatter={(v: number) => v.toFixed(1)}
                      style={{ fontSize: 11, fontWeight: 700, fill: '#0f172a' }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel
            title='Rank among provinces'
            footnote='1st is best. The line goes up when Aklan moves up the ranking.'
          >
            <div
              className='h-[260px] md:h-[300px]'
              role='img'
              aria-label={`Line chart of Aklan's CMCI rank: ${points
                .map(p => `${p.year}: ${ordinal(p.rank)}`)
                .join(', ')}`}
            >
              <ResponsiveContainer width='100%' height='100%'>
                <LineChart
                  data={points}
                  margin={{ top: 22, right: 16, bottom: 0, left: 0 }}
                >
                  <CartesianGrid vertical={false} stroke='#eef1f5' />
                  <XAxis
                    dataKey='year'
                    axisLine={{ stroke: '#c9d0da' }}
                    tickLine={false}
                    interval={0}
                    padding={{ left: 12, right: 0 }}
                    tick={{ fontSize: 11, fontWeight: 500, fill: '#5b6474' }}
                    dy={4}
                  />
                  <YAxis
                    width={32}
                    reversed
                    axisLine={false}
                    tickLine={false}
                    domain={[1, rankMax]}
                    ticks={rankTicks}
                    tick={{ fontSize: 11, fill: '#667085' }}
                  />
                  <Tooltip
                    cursor={{ stroke: '#c9d0da' }}
                    content={<YearTooltip />}
                  />
                  <Line
                    dataKey='rank'
                    stroke={BAR_STRONG}
                    strokeWidth={2.5}
                    dot={{
                      r: 4,
                      fill: BAR_STRONG,
                      stroke: '#fff',
                      strokeWidth: 2,
                    }}
                    activeDot={{ r: 6 }}
                    isAnimationActive={false}
                  >
                    <LabelList
                      dataKey='rank'
                      content={(props: {
                        x?: number | string;
                        y?: number | string;
                        index?: number;
                        value?: number | string;
                      }) => {
                        const i = props.index ?? 0;
                        const r = points[i].rank;
                        // Label below the dot when it is a dip (worse than
                        // both neighbours), so it never sits on the line.
                        const dip =
                          (points[i - 1]?.rank ?? 0) < r &&
                          (points[i + 1]?.rank ?? 0) < r;
                        return (
                          <text
                            x={Number(props.x)}
                            y={Number(props.y) + (dip ? 18 : -10)}
                            textAnchor='middle'
                            fontSize={11}
                            fontWeight={700}
                            fill='#0f172a'
                          >
                            {ordinal(r)}
                          </text>
                        );
                      }}
                    />
                  </Line>
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>

        <SourceBox>
          Source: DTI Cities and Municipalities Competitiveness Index (CMCI),{' '}
          <a
            href={cmciData.meta.url}
            target='_blank'
            rel='noreferrer'
            className='font-medium text-ba-blue hover:underline'
          >
            cmci.dti.gov.ph
          </a>
          . Provincial composite scores; the pillar breakdown is not published
          for provinces.
        </SourceBox>
      </div>
    </>
  );
}
