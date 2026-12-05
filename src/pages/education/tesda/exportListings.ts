import { downloadCsv } from '@/components/data-display/dataFormat';

import { snapshot, verifyUrl, type Program } from './training';

/** Export every filtered row, including those beyond the visible page. */
export function exportListings(rows: Program[]) {
  downloadCsv('aklan-tesda.csv', [
    [
      'Program',
      'Provider',
      'Municipality',
      'Provider address',
      'Listed phone',
      'NC level',
      'Mobile designation',
      'Source',
      'Checked',
    ],
    ...rows.map(p => [
      p.course,
      p.name,
      p.town,
      p.address,
      // Keep the +63 prefix as text instead of a spreadsheet expression.
      p.phone.startsWith('+') ? "'" + p.phone : p.phone,
      p.level,
      p.mobile ? 'MTP' : '',
      verifyUrl(p.name),
      snapshot.checked,
    ]),
  ]);
}
