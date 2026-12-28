import { describe, expect, it } from 'vitest';
import { createCalendar } from '../src/lib/calendar';
import { getCalendarOptions, getInvitation } from '../src/lib/content';

const invitation = getInvitation('hi', 'groom');
const options = getCalendarOptions(invitation, 'hi', 'groom');
const vivah = invitation.events.find(({ id }) => id === 'vivah')!;
/** Joins the folded lines again, as a calendar does. */
const read = (calendar: string) => calendar.replaceAll('\r\n ', '').split('\r\n');

describe('calendar files', () => {
  it('writes a ceremony with no time as a whole day', () => {
    const lines = read(createCalendar([{ ...vivah, start: null, end: null }], options));
    expect(lines).toContain('DTSTART;VALUE=DATE:20270227');
    expect(lines).toContain('DTEND;VALUE=DATE:20270228');
  });
  it('carries a ceremony past midnight, by the clock in India', () => {
    const lines = read(createCalendar([{ ...vivah, start: '22:00', end: '06:00' }], options));
    expect(lines).toContain('DTSTART:20270227T163000Z');
    expect(lines).toContain('DTEND:20270228T003000Z');
  });
  it('has every ceremony of the side, with its venue', () => {
    const lines = read(createCalendar(invitation.events, options));
    expect(lines.filter((line) => line === 'BEGIN:VEVENT')).toHaveLength(invitation.events.length);
    expect(lines).toContain('LOCATION:कमला श्री रिसॉर्ट\\, तिफरा\\, बिलासपुर\\, छत्तीसगढ़ 495001');
  });
  it('keeps every line within 75 bytes without breaking a letter', () => {
    const lines = createCalendar(invitation.events, options).split('\r\n');
    expect(Math.max(...lines.map((line) => Buffer.byteLength(line)))).toBeLessThanOrEqual(75);
    expect(lines.join('')).not.toContain('\ufffd');
  });
});
