import { useState } from 'react';

import { ArrowUpRight, Fan, RotateCcw, Zap } from 'lucide-react';

import { Panel, SegmentedSwitch } from '@/components/data-display/DataBlocks';
import { PageHead } from '@/components/site';
import { cn } from '@/lib/utils';

import { appliance, estimate, meterUsage, RateChoice, rates } from './estimate';

const months = Object.keys(rates) as (keyof typeof rates)[];
const latestMonth = months[months.length - 1];
const years = [...new Set(months.map(m => m.slice(-4)))];
const peak = Math.max(...Object.values(rates));
const money = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
});
const fieldStyle =
  'mt-1.5 flex w-full min-w-0 items-center rounded-[10px] border border-ba-line bg-white px-3.5 py-3 text-base font-semibold text-ba-ink focus-within:border-ba-blue focus-within:ring-2 focus-within:ring-ba-blue-line';

/** A decimal input with a visible unit and a matching accessible description. */
function Field({
  label,
  unit,
  value,
  onChange,
}: {
  label: string;
  unit?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className='block min-w-0 text-sm font-semibold text-ba-body'>
      {label}
      <span className={fieldStyle}>
        <input
          aria-description={unit}
          inputMode='decimal'
          autoComplete='off'
          maxLength={18}
          className='w-full min-w-0 tabular-nums outline-none'
          value={value}
          onChange={e => onChange(e.target.value)}
        />
        {unit && (
          <span
            aria-hidden='true'
            className='ml-2 shrink-0 text-sm font-normal text-ba-muted'
          >
            {unit}
          </span>
        )}
      </span>
    </label>
  );
}

/** The household rate in pesos per kWh, or null when no price applies. */
function ApplianceCalculator({ rate }: { rate: number | null }) {
  const [watts, setWatts] = useState('60');
  const [hours, setHours] = useState('8');
  const [days, setDays] = useState('30');
  const [less, setLess] = useState('2');
  const result = appliance(watts, hours, days, less, rate);
  return (
    <Panel
      title={
        <span className='flex items-center gap-2'>
          <Fan aria-hidden className='size-5 text-ba-blue' />
          Appliance cost & savings
        </span>
      }
    >
      <p className='text-sm text-ba-muted'>
        Try a 60 W fan or enter the wattage on your appliance. This estimate is
        separate from your household total.
        {rate !== null && <> Using ₱{rate.toFixed(4)}/kWh.</>}
      </p>
      <div className='grid grid-cols-2 items-end gap-3'>
        <Field label='Power' unit='W' value={watts} onChange={setWatts} />
        <Field label='Hours per day' value={hours} onChange={setHours} />
        <Field label='Days of use' value={days} onChange={setDays} />
        <Field label='Hours less per day' value={less} onChange={setLess} />
      </div>
      <div
        role='status'
        className='rounded-xl bg-ba-surface p-4 text-sm text-ba-body'
      >
        {result ? (
          <>
            <div className='flex flex-wrap items-baseline justify-between gap-1'>
              <span>
                {result.kwh.toLocaleString('en-PH', {
                  maximumSignificantDigits: 6,
                })}{' '}
                kWh over {days} {Number(days) === 1 ? 'day' : 'days'}
              </span>
              {result.cost !== null && (
                <strong className='text-xl text-ba-ink'>
                  {money.format(result.cost)}
                </strong>
              )}
            </div>
            <p className='mt-1'>
              {rate === null ? (
                'Check your household usage and rate above to see the cost.'
              ) : result.savings === null ? (
                'Hours saved must be between zero and daily use.'
              ) : (
                <>
                  Use it {less} {Number(less) === 1 ? 'hour' : 'hours'} less per
                  day to save about{' '}
                  <strong className='text-ba-blue'>
                    {money.format(result.savings)}
                  </strong>
                  .
                </>
              )}
            </p>
          </>
        ) : (
          <p>
            Use 1–31 days, up to 24 hours a day and positive watts up to
            100,000.
          </p>
        )}
      </div>
      <p className='text-[13px] leading-5 text-ba-muted'>
        Watts × hours per day × days ÷ 1,000 = kWh. Actual use varies for
        appliances that cycle on and off.
      </p>
    </Panel>
  );
}

/** Compare the entered kWh at each table rate and update the shared selection. */
function History({
  choice,
  choose,
  usage,
}: {
  choice: RateChoice;
  choose: (month: RateChoice) => void;
  usage: string | null;
}) {
  return (
    <Panel
      title='AKELCO residential rates'
      action={
        <span className='text-sm font-medium text-ba-muted'>
          {years.length === 1 ? years[0] + ' · ' : ''}₱/kWh
        </span>
      }
    >
      <p className='text-sm text-ba-muted'>
        Choose a month to compare costs for the same usage. Historical rates
        apply from 21 kWh.
      </p>
      <div className='flex flex-col gap-0.5'>
        {months.map(month => {
          const comparison = estimate(usage ?? '', month);
          return (
            <button
              key={month}
              type='button'
              aria-pressed={choice === month}
              aria-label={
                month +
                ', ₱' +
                rates[month].toFixed(4) +
                ' per kWh' +
                ('error' in comparison
                  ? ''
                  : ', ' + money.format(comparison.cost) + ' estimated')
              }
              onClick={() => choose(month)}
              className={cn(
                'grid min-h-8 grid-cols-[2rem_1fr_3.75rem] items-center gap-2 rounded-md px-1.5 text-left text-[13px] font-medium hover:bg-ba-surface focus-visible:outline-ba-blue',
                choice === month
                  ? 'bg-ba-blue-weak font-bold text-ba-blue'
                  : 'text-ba-body'
              )}
            >
              <span>
                {month.slice(0, 3)}
                {years.length > 1 && (
                  <span className='block text-xs'>{month.slice(-4)}</span>
                )}
              </span>
              <span className='rounded-full bg-ba-surface'>
                <span
                  className={cn(
                    'block h-2.5 rounded-full',
                    choice === month ? 'bg-ba-blue' : 'bg-ba-blue-line'
                  )}
                  style={{ width: (rates[month] / peak) * 100 + '%' }}
                />
              </span>
              <span className='text-right tabular-nums'>
                {rates[month].toFixed(4)}
              </span>
              {'error' in comparison ? null : (
                <span className='col-start-4 text-right tabular-nums'>
                  {money.format(comparison.cost)}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </Panel>
  );
}

/** Compare household electricity estimates locally, without storing meter readings. */
export default function ElectricityPage() {
  const [mode, setMode] = useState<'usage' | 'meter'>('usage');
  const [usage, setUsage] = useState('150');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [choice, setChoice] = useState<RateChoice>(latestMonth);
  const [custom, setCustom] = useState('');
  const kwh = mode === 'usage' ? usage : meterUsage(start, end);
  const bill =
    kwh === null
      ? {
          error:
            'Enter both meter readings. The current reading must be higher than the previous one.',
        }
      : estimate(kwh, choice, custom);
  const rate = 'error' in bill ? null : bill.rate;
  const source = choice === 'custom' ? 'My bill rate' : choice;
  function reset() {
    setMode('usage');
    setUsage('150');
    setStart('');
    setEnd('');
    setChoice(latestMonth);
    setCustom('');
  }
  return (
    <main className='grow bg-white'>
      <PageHead
        breadcrumbs={[{ label: 'Data' }, { label: 'Electricity' }]}
        title='Electricity bill estimator'
        description='Estimate your household electricity costs in Aklan using a past AKELCO rate or the rate on your bill.'
      />
      <div className='ba-container flex flex-col gap-5 pb-16'>
        <div className='grid items-stretch gap-5 lg:grid-cols-[1.2fr_1fr]'>
          <Panel
            title='Household usage'
            action={
              <button
                type='button'
                onClick={reset}
                className='inline-flex items-center gap-1.5 text-sm font-semibold text-ba-blue hover:underline'
              >
                <RotateCcw className='size-4' aria-hidden />
                Reset example
              </button>
            }
          >
            <SegmentedSwitch
              label='Usage method'
              className='self-start'
              options={[
                { value: 'usage', label: 'Monthly kWh' },
                { value: 'meter', label: 'Meter readings' },
              ]}
              value={mode}
              onChange={setMode}
            />
            {mode === 'usage' ? (
              <Field
                label='Monthly usage'
                unit='kWh'
                value={usage}
                onChange={setUsage}
              />
            ) : (
              <div className='grid gap-3 sm:grid-cols-2'>
                <Field
                  label='Previous reading'
                  unit='kWh'
                  value={start}
                  onChange={setStart}
                />
                <Field
                  label='Current reading'
                  unit='kWh'
                  value={end}
                  onChange={setEnd}
                />
              </div>
            )}
            <div
              className={choice === 'custom' ? 'grid gap-3 sm:grid-cols-2' : ''}
            >
              <label className='block min-w-0 text-sm font-semibold text-ba-body'>
                Rate source
                <select
                  className={fieldStyle}
                  value={choice}
                  onChange={e => setChoice(e.target.value as RateChoice)}
                >
                  <option value='custom'>My bill rate</option>
                  {[...months].reverse().map(m => (
                    <option key={m} value={m}>
                      {m.slice(0, 3)} {m.slice(-4)} · ₱{rates[m].toFixed(4)}/kWh
                    </option>
                  ))}
                </select>
              </label>
              {choice === 'custom' && (
                <Field
                  label='Your rate'
                  unit='₱/kWh'
                  value={custom}
                  onChange={setCustom}
                />
              )}
            </div>
            <p className='text-sm leading-5 text-ba-muted'>
              For a current estimate, choose “My bill rate” and use the price
              per kWh on your bill. Your entries stay on this page.
            </p>
          </Panel>
          <section className='flex min-w-0 flex-col justify-between gap-5 rounded-[18px] bg-ba-navy p-5 text-white md:p-7'>
            <div className='flex items-center justify-between gap-2'>
              <h2 className='text-base font-semibold'>
                Estimated monthly cost
              </h2>
              <Zap className='size-6 fill-ba-gold text-ba-gold' aria-hidden />
            </div>
            <div aria-live='polite' aria-atomic='true'>
              {'error' in bill ? (
                <p className='font-semibold text-ba-gold'>{bill.error}</p>
              ) : (
                <>
                  <output
                    aria-label='Estimated monthly cost'
                    className='block text-[36px] leading-tight font-extrabold tracking-tight wrap-anywhere tabular-nums md:text-5xl'
                  >
                    {money.format(bill.cost)}
                  </output>
                  <p className='mt-2 text-sm text-ba-notice-link'>
                    {bill.kwh.toLocaleString('en-PH')} kWh × ₱
                    {bill.rate.toFixed(4)}/kWh
                  </p>
                  <div className='mt-5 grid grid-cols-2 gap-3 border-t border-white/20 pt-4 text-sm text-ba-notice-link'>
                    <div>
                      {choice === 'custom' ? 'Rate source' : 'Historical rate'}
                      <strong className='mt-1 block text-base text-white'>
                        {source}
                      </strong>
                    </div>
                    <div>
                      Daily avg. (30 days)
                      <strong className='mt-1 block text-base wrap-anywhere text-white'>
                        {money.format(bill.cost / 30)}
                      </strong>
                    </div>
                  </div>
                </>
              )}
            </div>
            <p className='text-[13px] leading-5 text-ba-notice-link'>
              For planning only. Your bill may differ due to discounts,
              adjustments, fixed charges or previous balances.
            </p>
          </section>
        </div>
        <div className='grid items-start gap-5 lg:grid-cols-[1.2fr_1fr]'>
          <ApplianceCalculator rate={rate} />
          <History choice={choice} choose={setChoice} usage={kwh} />
        </div>
        <div className='rounded-2xl bg-ba-surface p-5 text-sm leading-6 text-ba-muted'>
          <a
            href='https://www.akelco.com.ph/rates.html'
            className='inline-flex items-center gap-1 font-semibold text-ba-blue hover:underline'
          >
            AKELCO power rates <ArrowUpRight aria-hidden className='size-4' />
          </a>
          <span> · Reviewed rates through {latestMonth}</span>
          <p>
            We use the monthly residential table. New rates appear after review.
            On 6 December 2026, the September banner showed ₱15.0685, matching
            the October row. The September row showed ₱15.1081.
          </p>
          <p>
            For use below 21 kWh or a discounted rate, enter the rate from your
            bill. This tool does not determine lifeline eligibility.
          </p>
        </div>
      </div>
    </main>
  );
}
