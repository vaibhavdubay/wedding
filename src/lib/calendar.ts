/**
 * Calendar entries for the ceremonies: files in the iCalendar format (RFC 5545), which every phone opens. A ceremony without a time yet is an all-day entry on its date.
 */
import type { Lang } from './content.ts';
import type { Venue, WeddingEvent } from './schema.ts';

export interface CalendarOptions {
  lang: Lang;
  venues: Venue[];
  /** The page of the invitation, linked from every entry. */
  pageUrl: string;
  /** Names the couple after the ceremony, for example "Tilak · Vaibhav with Priya". */
  couple: string;
}

const DAY = 86_400_000;
const LONGEST_LINE = 75;
const digitsOnly = (isoTime: string) => isoTime.replace(/[-:]|\.\d+/g, '');
/** A moment by the clock in India, as calendars write it in UTC: 20270227T163000Z. */
const toUtc = (date: string, time: string) => digitsOnly(new Date(`${date}T${time}:00+05:30`).toISOString());
const nextDay = (date: string) => new Date(Date.parse(date) + DAY).toISOString().slice(0, 10);

/** When an entry starts and ends. All-day entries end on the day after, as the format requires. */
function getSpan({ date, endDate, start, end }: WeddingEvent) {
  if (!start) return { isAllDay: true, from: digitsOnly(date), to: digitsOnly(nextDay(date)) };
  const from = toUtc(date, start);
  return { isAllDay: false, from, to: end ? toUtc(endDate ?? date, end) : from };
}

function describe(event: WeddingEvent, { lang, venues, pageUrl, couple }: CalendarOptions) {
  const venue = venues.find(({ id }) => id === event.venue);
  return {
    title: `${event.title[lang]} · ${couple}`,
    details: `${event.text[lang]}\n${pageUrl}#${event.id}`,
    location: venue ? [venue.name, venue.address].flatMap((line) => line?.[lang] ?? []).join(', ') : '',
  };
}

const escapeText = (text: string) => text.replace(/[\\;,]/g, '\\$&').replaceAll('\n', '\\n');

/** Breaks a line after 75 bytes, never inside a letter. Hindi letters take three bytes each. */
function foldLine(line: string): string {
  let folded = '';
  let length = 0;
  for (const letter of line) {
    const size = Buffer.byteLength(letter);
    if (length + size > LONGEST_LINE) {
      folded += '\r\n ';
      length = 1;
    }
    folded += letter;
    length += size;
  }
  return folded;
}

/** One calendar file with an entry for each ceremony. */
export function createCalendar(events: WeddingEvent[], options: CalendarOptions, madeAt = new Date()): string {
  const entries = events.flatMap((event) => {
    const { title, details, location } = describe(event, options);
    const { isAllDay, from, to } = getSpan(event);
    const kind = isAllDay ? ';VALUE=DATE' : '';
    return [
      'BEGIN:VEVENT',
      // The same for every view and language, so that adding a ceremony twice does not double it.
      `UID:${event.id}-${new URL(options.pageUrl).hostname}`,
      `DTSTAMP:${digitsOnly(madeAt.toISOString())}`,
      `DTSTART${kind}:${from}`,
      ...(to === from ? [] : [`DTEND${kind}:${to}`]),
      `SUMMARY:${escapeText(title)}`,
      `DESCRIPTION:${escapeText(details)}`,
      ...(location ? [`LOCATION:${escapeText(location)}`] : []),
      `URL:${options.pageUrl}#${event.id}`,
      'TRANSP:TRANSPARENT',
      'END:VEVENT',
    ];
  });
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Vaibhav and Priya//Wedding invitation//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', ...entries, 'END:VCALENDAR'];
  return `${lines.map(foldLine).join('\r\n')}\r\n`;
}

/** The answer of a page that serves one calendar file. */
export const calendarResponse = (calendar: string) =>
  new Response(calendar, { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
