import { expect, it } from 'vitest';
import { refresh } from './refresh-akelco.mjs';

const snapshot = { 'January 2026': 14.8495 };
const today = '2026-12';
const row = (month, rate) =>
  '<tr><td>' +
  month +
  '</td><td>KWH</td><td colspan="22">' +
  rate +
  '</td></tr>';
const source = (rows, month = 'February', rate = '12.6455', year = '2026') => `
<table><tr><td>${month} ${year}</td></tr><tr><td>Customer type</td><td>Peso per kWh</td></tr>
<tr><td>Residential 21 kWh and up</td><td>${rate}</td></tr></table>
<table><tr><td>${year}</td><td></td><td>R E S I D E N T I A L</td></tr>
<tr><td>Month</td><td></td><td>21 kWh up</td>${Array.from({ length: 21 }, (_, i) => '<td>' + (20 - i) + ' KWH</td>').join('')}</tr>${rows}</table>`;
const jan = row('JANUARY', '14.8495');
const feb = row('February', '\u200b12.6455');
const html = source(jan + feb);
const read = async () => html;

it('adds a verified month and leaves a repeat check unchanged', async () => {
  const next = await refresh(snapshot, read, today);
  expect(next).toEqual({ ...snapshot, 'February 2026': 12.6455 });
  expect(await refresh(next, read, today)).toEqual(next);
});

it('rejects inconsistent readings and propagates source outages', async () => {
  let i = 0;
  await expect(
    refresh(
      snapshot,
      async () => (i++ ? html : html.replace('14.8495', '14.7495')),
      today
    )
  ).rejects.toThrow();
  await expect(
    refresh(
      snapshot,
      async () => {
        throw Error('offline');
      },
      today
    )
  ).rejects.toThrow('offline');
});

it.each([
  ['internal space in price', html.replace('14.8495', '1 4.8495')],
  [
    'missing 21 kWh cell',
    source(
      '<tr><td>January</td><td>KWH</td>' +
        '<td>14.1879</td>'.repeat(21) +
        '</tr>' +
        feb
    ),
  ],
  ['commercial only', html.replace('R E S I D E N T I A L', 'commercial')],
  ['wrong column', html.replace('21 kWh up', '20 kWh')],
  ['duplicate row', source(jan + jan + feb)],
  ['skipped row', source(feb)],
  ['incomplete result', source(jan, 'January', '14.8495')],
  ['missing rate', source(jan + row('February', ''))],
  ['zero', source(jan + row('February', '0.0000'))],
  ['partial number', source(jan + row('February', '12.6455xyz'))],
  ['conflicting banner', source(jan + feb, 'February', '15.1234')],
  ['future period', source(jan + feb, 'February', '12.6455', '2027')],
  ['wrong year', source(jan + feb, 'February', '12.6455', '2025')],
])('stops on %s', async (_, page) => {
  await expect(
    refresh({ ...snapshot, 'February 2026': 12.6455 }, async () => page, today)
  ).rejects.toThrow();
});

it('keeps December when AKELCO rolls over to a January-only page, but refuses a gap', async () => {
  const newYear = async () =>
    source(row('January', '12.3456'), 'January', '12.3456', '2027');
  const past = { 'December 2026': 13.25 };
  expect(await refresh(past, newYear, '2027-01')).toEqual({
    ...past,
    'January 2027': 12.3456,
  });
  await expect(refresh(snapshot, newYear, '2027-01')).rejects.toThrow(/Gap/);
});

it('reports a correction without mutating the reviewed data', async () => {
  const revised = async () => html.replace('14.8495', '14.8512');
  expect((await refresh(snapshot, revised, today))['January 2026']).toBe(
    14.8512
  );
  expect(snapshot['January 2026']).toBe(14.8495);
});

it('accepts only the exact reviewed September discrepancy', async () => {
  const rows =
    'January February March April May June July August September October'
      .split(' ')
      .map((m, i) => row(m, i === 9 ? '15.0685' : '15.1081'))
      .join('');
  const reviewed = source(rows, 'September', '15.0685');
  expect(
    (await refresh(snapshot, async () => reviewed, today))['September 2026']
  ).toBe(15.1081);
  await expect(
    refresh(snapshot, async () => source(rows, 'September', '15.0686'), today)
  ).rejects.toThrow(/conflicts/);
});
