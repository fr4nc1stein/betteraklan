import { FC, useState } from 'react';

import { NotListed } from '@/components/site';
import {
  Breakdown,
  Panel,
  SegmentedSwitch,
  SourceBox,
  StatTile,
} from '@/components/data-display/DataBlocks';
import { formatPesoWords } from '@/components/data-display/dataFormat';

import budgetSummary from '@/data/transparency/budgetSummary';

import {
  ReportIssue,
  TransparencyHead,
} from '@/pages/transparency/components/TransparencyBlocks';

const STATUS_LABEL: Record<string, string> = {
  actual: 'actual',
  current: 'current year',
  proposed: 'proposed',
};

// Hidden for now — proposed budget years (e.g. 2026) aren't finalized yet.
const visibleBudgetSummary = budgetSummary.filter(y => y.status !== 'proposed');

const BudgetPage: FC = () => {
  const [selectedYear, setSelectedYear] = useState(
    visibleBudgetSummary[visibleBudgetSummary.length - 1].year
  );

  const current =
    visibleBudgetSummary.find(y => y.year === selectedYear) ??
    visibleBudgetSummary[visibleBudgetSummary.length - 1];

  const income = current.income;
  const exp = current.expenditure;
  const incomeTotal =
    income.totalReceipts ??
    income.totalLocalSources + (income.totalExternalSources ?? 0);
  const net =
    exp && income.totalReceipts
      ? income.totalReceipts - exp.totalExpenditures
      : undefined;
  const ntaShare =
    incomeTotal > 0 ? income.nationalTaxAllotment / incomeTotal : 0;

  return (
    <>
      <TransparencyHead
        crumbs={[{ label: 'Budget' }]}
        title='Provincial budget'
        description='Income and spending of the Province of Aklan by year, from its Annual Budget Reports.'
        actions={
          <SegmentedSwitch
            label='Budget year'
            value={selectedYear}
            onChange={setSelectedYear}
            options={visibleBudgetSummary.map(y => ({
              value: y.year,
              label: y.year,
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
            label={`Total income, ${current.year}`}
            value={
              income.totalReceipts
                ? formatPesoWords(income.totalReceipts)
                : undefined
            }
            note={`Local and national sources (${STATUS_LABEL[current.status]})`}
          />
          <StatTile
            label={`Total spending, ${current.year}`}
            value={exp ? formatPesoWords(exp.totalExpenditures) : undefined}
            note='Salaries, operations, projects and other costs'
          />
          <StatTile
            label='Income minus spending'
            value={
              net === undefined
                ? undefined
                : net === 0
                  ? 'Balanced'
                  : formatPesoWords(net)
            }
            note={
              net === undefined
                ? undefined
                : net === 0
                  ? 'Income and spending are the same amount'
                  : net > 0
                    ? 'More came in than was spent'
                    : 'More was spent than came in'
            }
          />
          <StatTile
            label='National Tax Allotment'
            value={formatPesoWords(income.nationalTaxAllotment)}
            note={`${Math.round(ntaShare * 100)}% of income comes from the national government`}
          />
        </section>

        <div className='grid items-start gap-5 lg:grid-cols-2'>
          <Panel
            title={`Where the money comes from, ${current.year}`}
            footnote={
              income.philhealthPayments
                ? `The report also lists ${formatPesoWords(income.philhealthPayments)} in PhilHealth payments to provincial hospitals, which are not added to the total above.`
                : undefined
            }
          >
            <p className='-mt-2 text-[14px] text-ba-muted'>
              {formatPesoWords(incomeTotal)} in income (
              {STATUS_LABEL[current.status]}).
            </p>
            <Breakdown
              total={incomeTotal}
              items={[
                {
                  label: 'National Tax Allotment',
                  value: income.nationalTaxAllotment,
                  hint: 'Share of national taxes given to the province',
                },
                {
                  label: 'Local fees and enterprises',
                  value: income.totalNonTaxRevenue,
                  hint: 'Hospitals, ports and other services, plus fees',
                },
                {
                  label: 'Local taxes',
                  value: income.totalTaxRevenue,
                  hint: 'Real property, business and other taxes',
                },
              ]}
            />
          </Panel>

          <Panel title={`What it is spent on, ${current.year}`}>
            {exp ? (
              <>
                <p className='-mt-2 text-[14px] text-ba-muted'>
                  {formatPesoWords(exp.totalExpenditures)} in spending.
                </p>
                <Breakdown
                  total={exp.totalExpenditures}
                  items={[
                    {
                      label: 'Operations (MOOE)',
                      value: exp.maintenanceAndOperatingExpenses,
                      hint: 'Supplies, utilities, repairs and services',
                    },
                    {
                      label: 'Salaries and benefits',
                      value: exp.personalServices,
                      hint: 'Personal services for provincial staff',
                    },
                    {
                      label: 'Special purpose funds',
                      value: exp.specialPurposeAppropriation,
                      hint: 'Development fund, disaster fund and others',
                    },
                    {
                      label: 'Projects and equipment',
                      value: exp.capitalOutlay,
                      hint: 'Capital outlay: buildings, roads, vehicles',
                    },
                    {
                      label: 'Loan interest and fees',
                      value: exp.financialExpenses,
                      hint: 'Financial expenses',
                    },
                  ]}
                />
              </>
            ) : (
              <p className='text-[15px] leading-6'>
                <NotListed
                  label={`The ${current.year} spending breakdown is not listed yet`}
                />
              </p>
            )}
          </Panel>
        </div>

        <SourceBox>
          Source: Province of Aklan Annual Budget Reports (FDPP Form 1b), CY
          2025 and FY 2026. {current.sourceNote}
        </SourceBox>

        <ReportIssue
          title='See a number that looks wrong?'
          text='Tell us which figure and where you saw it, and we will check it against the budget report.'
        />
      </div>
    </>
  );
};

export default BudgetPage;
