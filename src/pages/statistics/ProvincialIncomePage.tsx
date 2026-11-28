import { useState } from 'react';

import {
  Breakdown,
  Panel,
  RankedBars,
  SegmentedSwitch,
  SourceBox,
  StatTile,
} from '@/components/data-display/DataBlocks';
import { formatPesoWords } from '@/components/data-display/dataFormat';

import ariData from '@/data/statistics/ari.json';

import { StatisticsHead } from './components/StatisticsHead';

/** The ARI figures are in millions of pesos. */
const M = 1_000_000;

// Proposed years (e.g. 2026) are not actual or current income yet.
const visibleAriData = ariData.filter(d => d.status !== 'proposed');

const yearOf = (period: string) => period.replace(/^\D+-?/, '');

export default function ProvincialIncomePage() {
  const [period, setPeriod] = useState(
    visibleAriData[visibleAriData.length - 1].period
  );
  const data =
    visibleAriData.find(d => d.period === period) ??
    visibleAriData[visibleAriData.length - 1];

  const lsr = data.locally_sourced_revenue;
  const nta = data.other_income_sources.national_tax_allotment;
  const otherShares =
    data.other_shares_from_national_tax_collection.total_other_shares;
  const interest = data.other_income_sources.interest_income;
  const total = data.summary_indicators.annual_regular_income;
  const year = yearOf(data.period);

  const localSources = [
    {
      label: 'Economic enterprises',
      value: lsr.non_tax_revenue.receipts_from_economic_enterprises,
    },
    {
      label: 'Real property tax',
      value: lsr.tax_revenue.real_property_tax_general_fund,
    },
    { label: 'Other taxes', value: lsr.tax_revenue.other_taxes },
    { label: 'Business tax', value: lsr.tax_revenue.tax_on_business },
    {
      label: 'Service and user charges',
      value: lsr.non_tax_revenue.service_user_charges,
    },
    { label: 'Regulatory fees', value: lsr.non_tax_revenue.regulatory_fees },
  ].sort((a, b) => b.value - a.value);
  const topLocal = localSources[0];

  const zeroParts = [
    otherShares === 0 && 'other national tax shares',
    interest === 0 && 'interest income',
  ].filter(Boolean);

  return (
    <>
      <StatisticsHead
        crumb='Provincial income'
        title='Provincial income'
        description="Where the Province of Aklan's regular income comes from each year, from its Annual Budget Report."
        actions={
          <SegmentedSwitch
            label='Budget year'
            value={period}
            onChange={setPeriod}
            options={visibleAriData.map(d => ({
              value: d.period,
              label: yearOf(d.period),
            }))}
          />
        }
      />

      <div className='ba-container flex flex-col gap-5 md:gap-6'>
        <section
          aria-label='Headline numbers'
          className='grid grid-cols-2 gap-3 pt-1 md:gap-5 lg:grid-cols-4'
        >
          <StatTile
            label={`Regular income, ${year}`}
            value={formatPesoWords(total * M)}
            note={
              data.status === 'actual'
                ? 'Actual money received in the year'
                : 'Current-year figure from the budget report'
            }
          />
          <StatTile
            label='Raised locally'
            value={data.summary_indicators.dependency_rates.lsr_dependency}
            note={`${formatPesoWords(lsr.total_locally_sourced_revenue * M)} from local taxes, fees and enterprises`}
          />
          <StatTile
            label='From the national government'
            value={data.summary_indicators.dependency_rates.nta_dependency}
            note={`${formatPesoWords(nta * M)} as National Tax Allotment (NTA)`}
          />
          <StatTile
            label='Largest local source'
            value={topLocal.label}
            note={`${formatPesoWords(topLocal.value * M)}, ${Math.round(
              (topLocal.value / lsr.total_locally_sourced_revenue) * 100
            )}% of local income`}
          />
        </section>

        <div className='grid items-start gap-5 lg:grid-cols-2'>
          <Panel
            title={`Where the money came from in ${year}`}
            footnote={
              zeroParts.length > 0
                ? `${zeroParts.join(' and ').replace(/^./, c => c.toUpperCase())} were reported as zero.`
                : undefined
            }
          >
            <p className='-mt-2 text-[14px] text-ba-muted'>
              {formatPesoWords(total * M)} regular income.
            </p>
            <Breakdown
              items={[
                {
                  label: 'National Tax Allotment',
                  value: nta * M,
                  hint: 'Share of national taxes given to the province',
                },
                {
                  label: 'Local fees and enterprises',
                  value: lsr.non_tax_revenue.total_non_tax_revenue * M,
                  hint: 'Hospitals, ports and other services, plus fees',
                },
                {
                  label: 'Local taxes',
                  value: lsr.tax_revenue.total_tax_revenue * M,
                  hint: 'Real property, business and other taxes',
                },
                { label: 'Other national tax shares', value: otherShares * M },
                { label: 'Interest income', value: interest * M },
              ]}
            />
          </Panel>

          <Panel
            title='Local income in detail'
            footnote={`Total raised locally: ${formatPesoWords(
              lsr.total_locally_sourced_revenue * M
            )}.`}
          >
            <RankedBars
              labelWidth='w-[128px] md:w-[180px]'
              rows={localSources.map((s, i) => ({
                key: s.label,
                label: s.label,
                value: s.value,
                display:
                  s.value >= 1000
                    ? `₱${(s.value / 1000).toFixed(2)}B`
                    : `₱${s.value.toLocaleString()}M`,
                highlight: i === 0,
              }))}
            />
          </Panel>
        </div>

        <SourceBox>
          Source: {data.source}.
          {'note' in data && data.note ? ` ${data.note}` : ''} Income statistics
          for every province are also published by the Bureau of Local
          Government Finance (BLGF) on{' '}
          <a
            href='https://data.bettergov.ph/datasets/9/resources/31'
            target='_blank'
            rel='noreferrer'
            className='font-medium text-ba-blue hover:underline'
          >
            data.bettergov.ph
          </a>
          .
        </SourceBox>
      </div>
    </>
  );
}
