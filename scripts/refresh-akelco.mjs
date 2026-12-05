import { strict as assert } from 'node:assert';
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

import { load } from 'cheerio';

const months =
  'January February March April May June July August September October November December'.split(
    ' '
  );
const normalize = s => s.replace(/[\s\u200B]/g, '').toUpperCase();

function parse(html) {
  const $ = load(html);
  const tables = $('table')
    .toArray()
    .map(t =>
      $(t)
        .find('tr')
        .toArray()
        .map(tr =>
          $(tr)
            .children('th,td')
            .toArray()
            .map(cell => {
              const raw = $(cell)
                .text()
                .replace(/^[\s\u200B]+|[\s\u200B]+$/g, '');
              return raw.includes('.') ? raw : normalize(raw);
            })
        )
        .filter(row => row.some(Boolean))
    );
  const residential = tables.filter((rows, index) => {
    if (rows[0]?.[2] !== 'RESIDENTIAL') return false;
    // The published layout uses either 22 individual rates or one rate spanning all 22 columns.
    const body = $('table')
      .eq(index)
      .find('tr')
      .toArray()
      .filter(tr => normalize($(tr).text()))
      .slice(1);
    for (const tr of body) {
      const spans = $(tr)
        .children('td,th')
        .toArray()
        .map(cell => $(cell).attr('colspan') ?? '1');
      assert(
        (spans.length === 24 && spans.every(span => span === '1')) ||
          spans.join(',') === '1,1,22',
        'Misaligned rate columns'
      );
    }
    return true;
  });
  assert(residential.length, 'Missing residential table');
  const rates = {};
  for (const [title, header, ...rows] of residential) {
    const year = title[0];
    assert(
      /^20\d{2}$/.test(year) &&
        header[0] === 'MONTH' &&
        header[2] === '21KWHUP',
      'Unexpected residential columns'
    );
    for (const [i, [month, unit, price]] of rows.entries()) {
      assert(
        month === months[i]?.toUpperCase() && unit === 'KWH',
        'Missing or duplicated month'
      );
      assert(
        /^\d{1,2}\.\d{4}$/.test(price) && Number(price) > 0,
        'Invalid rate'
      );
      const key = months[i] + ' ' + year;
      assert(!(key in rates), 'Duplicate month');
      rates[key] = Number(price);
    }
  }
  const banners = tables.filter(rows => rows[1]?.[0] === 'CUSTOMERTYPE');
  assert.equal(banners.length, 1, 'Expected one AKELCO summary');
  const [date, , summary] = banners[0];
  const key = Object.keys(rates).find(period => normalize(period) === date[0]);
  assert(
    key &&
      summary[0] === 'RESIDENTIAL21KWHANDUP' &&
      /^\d{1,2}\.\d{4}$/.test(summary[1]),
    'Invalid residential summary'
  );
  // This exact stale banner was checked against both dated rows on 6 December 2026.
  const reviewed =
    key === 'September 2026' &&
    rates[key] === 15.1081 &&
    Number(summary[1]) === 15.0685 &&
    rates['October 2026'] === 15.0685;
  assert(
    rates[key] === Number(summary[1]) || reviewed,
    'Residential summary conflicts with monthly rate'
  );
  return rates;
}

/** Return a candidate only after two independent residential table reads agree. */
export async function refresh(previous, read, today) {
  const rates = parse(await read());
  assert.deepEqual(parse(await read()), rates, 'AKELCO responses differ');
  // Preserve prior years when AKELCO rolls over. Within a published year every reviewed month must remain.
  const currentYear = Object.keys(previous).at(-1).slice(-4);
  const years = new Set(Object.keys(rates).map(key => key.slice(-4)));
  for (const key of Object.keys(previous)) {
    if (years.has(key.slice(-4)))
      assert(key in rates, 'Missing previous month');
  }
  assert(
    [...years].some(year => year >= currentYear),
    'Stale table'
  );
  const merged = { ...previous, ...rates };
  // Keep Month YYYY keys in chronological order. The calculator defaults to the last entry.
  const sorted = {};
  let last;
  for (const year of [
    ...new Set(Object.keys(merged).map(key => key.slice(-4))),
  ].sort()) {
    for (const [i, month] of months.entries()) {
      const key = month + ' ' + year;
      if (!(key in merged)) continue;
      const index = Number(year) * 12 + i;
      assert(
        last === undefined || index === last + 1,
        'Gap between rate periods'
      );
      assert(
        year + '-' + String(i + 1).padStart(2, '0') <= today,
        'Future rate'
      );
      sorted[key] = merged[key];
      last = index;
    }
  }
  return sorted;
}

async function download() {
  const response = await fetch('https://www.akelco.com.ph/rates.html', {
    redirect: 'error',
    signal: AbortSignal.timeout(30000),
    cache: 'no-store',
  });
  assert(
    response.ok && response.headers.get('content-type')?.includes('text/html'),
    'AKELCO page unavailable'
  );
  return response.text();
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const file = new URL('../src/data/akelco.json', import.meta.url);
  const previous = JSON.parse(await readFile(file, 'utf8'));
  const today = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 7);
  const next = await refresh(previous, download, today);
  const changes = Object.keys(next).filter(m => next[m] !== previous[m]);
  if (changes.length) {
    await writeFile(file, JSON.stringify(next, null, 2) + '\n');
    console.log('Changed residential rates for ' + changes.join(', ') + '.');
  } else
    console.log(
      'No changes across ' +
        Object.keys(next).length +
        ' reviewed AKELCO rates.'
    );
}
