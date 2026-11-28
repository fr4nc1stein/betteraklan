/**
 * Number formatting and small helpers for the Statistics and Transparency
 * pages (kept apart from DataBlocks.tsx so that file only exports components).
 */

/** Lighter bar colour used next to `ba-blue` in charts. */
export const BAR_WEAK = '#9dbaf2';
export const BAR_STRONG = '#0b5cdb';

/* -------------------------------------------------------------------------- */
/* Formatting                                                                 */
/* -------------------------------------------------------------------------- */

/** ₱2.99 billion · ₱136.7 million · ₱45,000 */
export const formatPesoWords = (amount: number, digits = 2): string => {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '−' : '';
  if (abs >= 1_000_000_000)
    return `${sign}₱${(abs / 1_000_000_000).toFixed(digits)} billion`;
  if (abs >= 1_000_000)
    return `${sign}₱${(abs / 1_000_000).toFixed(1)} million`;
  return `${sign}₱${Math.round(abs).toLocaleString('en-PH')}`;
};

export const formatPercent = (value: number, digits = 0) =>
  `${(value * 100).toFixed(digits)}%`;

/** 1st, 2nd, 3rd, 4th, 11th, 21st … */
export const ordinal = (n: number) => {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
};

/* -------------------------------------------------------------------------- */
/* Missing data                                                               */
/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/* CSV download                                                               */
/* -------------------------------------------------------------------------- */

/** Build a CSV from rows and hand it to the browser as a download. */
export const downloadCsv = (
  filename: string,
  rows: (string | number | null | undefined)[][]
) => {
  const cell = (v: string | number | null | undefined) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = rows.map(r => r.map(cell).join(',')).join('\n');
  const url = URL.createObjectURL(
    new Blob([csv], { type: 'text/csv;charset=utf-8' })
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
