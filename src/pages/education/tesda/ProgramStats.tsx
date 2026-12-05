import { useState } from 'react';

import {
  Panel,
  RankedBars,
  SegmentedSwitch,
} from '@/components/data-display/DataBlocks';
import type { Program } from './training';

/** Counts reflect the current filters. Selecting a label narrows the same list. */
export function ProgramStats({
  rows,
  select,
}: {
  /** Every match, including rows beyond the current page. */
  rows: Program[];
  /** Apply the selected bar as a directory filter. */
  select: (key: 'town' | 'level', value: string) => void;
}) {
  const [group, setGroup] = useState<'town' | 'level'>('town');
  const counts = new Map<string, number>();
  for (const row of rows)
    counts.set(row[group], (counts.get(row[group]) ?? 0) + 1);
  return (
    <Panel
      id='program-chart'
      className='scroll-mt-32'
      title='Program listings'
      footnote='Select a label to filter the results. Counts refer to provider listings, not available slots.'
    >
      <SegmentedSwitch
        label='Group programs by'
        value={group}
        onChange={setGroup}
        options={[
          { label: 'Municipality', value: 'town' },
          { label: 'Qualification', value: 'level' },
        ]}
      />
      <RankedBars
        labelWidth='w-[108px]'
        valueWidth='w-8'
        rows={[...counts]
          .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
          .map(([key, value], i) => ({
            key,
            value,
            display: value,
            highlight: i === 0,
            label: (
              <button
                type='button'
                className='text-ba-blue hover:underline'
                onClick={() => select(group, key)}
              >
                {key}
              </button>
            ),
          }))}
      />
    </Panel>
  );
}
