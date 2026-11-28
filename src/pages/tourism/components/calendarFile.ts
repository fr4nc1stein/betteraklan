import type { CalendarEntry } from '@/data/tourism/towns';
import { towns } from '@/data/tourism/towns';

const pad = (n: number) => String(n).padStart(2, '0');
const ymd = (d: Date) =>
  `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;

const WEEKDAY_INDEX = { SU: 0, FR: 5 } as const;

/** Next occurrence (today or later) of a calendar entry's start date. */
function nextStart(entry: CalendarEntry, from: Date): Date | null {
  const rule = entry.rule;
  if (!rule) return null;
  for (const year of [from.getFullYear(), from.getFullYear() + 1]) {
    let date: Date;
    if ('day' in rule) {
      date = new Date(year, entry.month - 1, rule.day);
    } else {
      const first = new Date(year, entry.month - 1, 1);
      const offset = (WEEKDAY_INDEX[rule.weekday] - first.getDay() + 7) % 7;
      date = new Date(year, entry.month - 1, 1 + offset + (rule.nth - 1) * 7);
    }
    const end = new Date(date);
    if ('day' in rule && rule.endDay) end.setDate(rule.endDay);
    if (end >= new Date(from.getFullYear(), from.getMonth(), from.getDate()))
      return date;
  }
  return null;
}

const escapeText = (s: string) =>
  s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,');

/** iCalendar (.ics) file with every dated festival, repeating yearly. */
export function buildFestivalCalendar(
  entries: CalendarEntry[],
  now = new Date()
): string {
  const stamp = `${ymd(now)}T000000Z`;
  const events = entries.flatMap(entry => {
    const start = nextStart(entry, now);
    if (!start || !entry.rule) return [];
    const end = new Date(start);
    if ('day' in entry.rule && entry.rule.endDay)
      end.setDate(entry.rule.endDay + 1);
    else end.setDate(end.getDate() + 1);
    const rrule =
      'day' in entry.rule
        ? 'RRULE:FREQ=YEARLY'
        : `RRULE:FREQ=YEARLY;BYMONTH=${entry.month};BYDAY=${entry.rule.nth}${entry.rule.weekday}`;
    const where = entry.towns
      .map(slug => towns.find(t => t.slug === slug)?.name ?? slug)
      .join(', ');
    return [
      'BEGIN:VEVENT',
      `UID:${entry.id}@betteraklan`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(start)}`,
      `DTEND;VALUE=DATE:${ymd(end)}`,
      rrule,
      `SUMMARY:${escapeText(entry.longTitle ?? entry.title)}`,
      `LOCATION:${escapeText(`${where}, Aklan`)}`,
      `DESCRIPTION:${escapeText(
        'Date as given on the town’s tourism page. Check with the town before you travel.'
      )}`,
      'END:VEVENT',
    ];
  });
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//BetterAklan//Aklan festivals//EN',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:Aklan festivals',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');
}

/** Save the festival calendar as aklan-festivals.ics. */
export function downloadFestivalCalendar(entries: CalendarEntry[]) {
  const blob = new Blob([buildFestivalCalendar(entries)], {
    type: 'text/calendar;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'aklan-festivals.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
