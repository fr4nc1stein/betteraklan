import { FC, useState } from 'react';

import {
  RankedBars,
  SegmentedSwitch,
} from '@/components/data-display/DataBlocks';
import { formatPesoWords } from '@/components/data-display/dataFormat';

import procurementPlan from '@/data/transparency/procurementPlan';

import { formatPesoAdaptive } from '@/lib/format';

const INITIAL_ROWS = 10;

/** Each office's planned purchases for the year (not contracts awarded). */
const AnnualProcurementPlan: FC = () => {
  const [selectedYear, setSelectedYear] = useState(
    procurementPlan[procurementPlan.length - 1].year
  );
  const [showAll, setShowAll] = useState(false);

  const current =
    procurementPlan.find(y => y.year === selectedYear) ??
    procurementPlan[procurementPlan.length - 1];
  const departments = [...current.departments].sort(
    (a, b) => b.totalCost - a.totalCost
  );
  const shown = showAll ? departments : departments.slice(0, INITIAL_ROWS);
  const top = departments[0];

  return (
    <section
      aria-labelledby='app-title'
      className='flex flex-col gap-5 rounded-[18px] border border-ba-line bg-white p-4 md:p-6'
    >
      <div className='flex flex-col gap-3 md:flex-row md:items-start md:justify-between'>
        <div className='max-w-[640px]'>
          <h2
            id='app-title'
            className='text-[16px] font-bold text-ba-ink md:text-[17px]'
          >
            Annual Procurement Plan {current.year}
          </h2>
          <p className='mt-1 text-[14px] leading-[21px] text-ba-muted'>
            What each office plans to buy this year, as filed with the Bids and
            Awards Committee. This is a plan, not the list of contracts actually
            awarded.
          </p>
        </div>
        <SegmentedSwitch
          label='Plan year'
          value={selectedYear}
          onChange={y => {
            setSelectedYear(y);
            setShowAll(false);
          }}
          options={procurementPlan.map(y => ({ value: y.year, label: y.year }))}
        />
      </div>

      <dl className='grid grid-cols-1 gap-3 sm:grid-cols-3'>
        {[
          {
            term: 'Total planned',
            desc: formatPesoWords(current.grandTotal),
          },
          {
            term: 'Largest plan',
            desc: top ? `${top.department}` : '—',
            sub: top ? formatPesoWords(top.totalCost) : undefined,
          },
          {
            term: 'Offices listed',
            desc: current.departments.length.toLocaleString(),
          },
        ].map(item => (
          <div key={item.term} className='rounded-xl bg-ba-surface px-4 py-3'>
            <dt className='text-[13px] font-medium text-ba-muted'>
              {item.term}
            </dt>
            <dd className='mt-0.5 text-[18px] leading-snug font-bold text-ba-ink'>
              {item.desc}
              {item.sub && (
                <span className='block text-[13px] font-medium text-ba-muted'>
                  {item.sub}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>

      <RankedBars
        labelWidth='w-[120px] sm:w-[220px] md:w-[300px]'
        rows={shown.map((d, i) => ({
          key: d.department,
          label: <span title={d.department}>{d.department}</span>,
          value: d.totalCost,
          display: formatPesoAdaptive(d.totalCost, 1).fullString.replace(
            '.0 ',
            ' '
          ),
          highlight: i === 0,
        }))}
        valueWidth='w-[84px] md:w-[96px]'
      />

      {departments.length > INITIAL_ROWS && (
        <button
          type='button'
          onClick={() => setShowAll(s => !s)}
          className='self-start text-[14px] font-semibold text-ba-blue hover:underline'
        >
          {showAll
            ? 'Show fewer offices'
            : `Show all ${departments.length} offices`}
        </button>
      )}

      <p className='text-[12px] leading-[18px] text-ba-muted md:text-[13px]'>
        {current.sourceNote}
      </p>
    </section>
  );
};

export default AnnualProcurementPlan;
