import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { checkReferences, getEventsForView, getKin, groupByDay, findLaunchGaps, findLaunchProblems, loadContent } from '../src/lib/content';
import { eventSchema } from '../src/lib/schema';
import { formatTime, getDateParts } from '../src/i18n/ui';

const content = loadContent();
const ids = (view: 'both' | 'groom' | 'bride') => getEventsForView(content.events, view, 'draft').map((e) => e.id);

describe('sides', () => {
  it('keeps the Upanayan off the bride side only', () => {
    expect(ids('groom')).toContain('upanayan');
    expect(ids('both')).toContain('upanayan');
    expect(ids('bride')).not.toContain('upanayan');
  });
  it('gives each side its own words for the baraat', () => {
    const title = (v: 'groom' | 'bride') => getEventsForView(content.events, v, 'draft').find((e) => e.id === 'baraat')!.title.en;
    expect(title('groom')).toBe('Baarat Prasthan');
    expect(title('bride')).toContain('Swagat');
  });
});

describe('ceremonies by day', () => {
  it('shows a ceremony only once it has a date, in order of date', () => {
    const dates = content.events.map(({ date }) => date);
    expect(dates).not.toContain(null);
    expect(dates).toEqual([...dates].sort());
  });
  it('keeps ceremonies of one day together', () => {
    const days = groupByDay(getEventsForView(content.events, 'bride', 'draft'));
    expect(days.find(([first]) => first!.date === '2027-02-26')!.map(({ id }) => id)).toEqual(['mehndi', 'sangeet']);
  });
  it('has artwork and colours for every ceremony, including those not in use', () => {
    const artwork = ['Emblem', 'EmblemExtras', 'Ceremonies'].map((name) => readFileSync(`src/components/${name}.astro`, 'utf8')).join('');
    const styles = readFileSync('src/styles/global.css', 'utf8');
    for (const { emblem, light } of parse(readFileSync('content/events.yaml', 'utf8'))) {
      if (emblem !== 'havan') expect(artwork).toContain(`=== '${emblem}'`);
      expect(styles).toContain(`--light-${light}:`);
    }
  });
});

describe('names of the families', () => {
  it('lists both sides together on the combined view only', () => {
    const name = (hi: string) => ({ hi, en: hi });
    const { groom, bride, both } = content.families;
    const families = {
      groom: { ...groom, people: { ...groom.people, hosts: [name('क')] } },
      bride: { ...bride, people: { ...bride.people, hosts: [name('ख')] } },
      both,
    };
    const hosts = (view: 'both' | 'groom' | 'bride') => getKin(families, view).people.hosts.map(({ hi }) => hi);
    expect(hosts('both')).toEqual(['क', 'ख']);
    expect(hosts('bride')).toEqual(['ख']);
  });
});

describe('live stage', () => {
  it('never shows a draft event', () => {
    const events = content.events.map((e, i) => ({ ...e, status: i === 0 ? 'confirmed' as const : 'draft' as const }));
    expect(getEventsForView(events, 'both', 'live')).toHaveLength(1);
  });
  it('blocks launch without a confirmed Vivah', () => {
    const events = content.events.map((e) => ({ ...e, status: 'draft' as const }));
    expect(findLaunchProblems({ ...content, events })).toContain('Vivah: not confirmed.');
  });
  it('blocks a dated ceremony left as a draft, which would silently disappear', () => {
    const events = content.events.map((e) => ({ ...e, status: e.id === 'tilak' ? 'draft' as const : 'confirmed' as const }));
    expect(findLaunchProblems({ ...content, events })).toEqual(['Tilak: not confirmed.']);
  });
  it('blocks a Vivah with no venue, and only mentions missing times and other places', () => {
    const events = content.events.map((e) => ({ ...e, status: 'confirmed' as const, start: null, venue: null }));
    const problems = findLaunchProblems({ ...content, events });
    expect(problems.join()).not.toContain('time');
    expect(findLaunchGaps({ ...content, events })).toContain('Tilak: start time.');
    expect(problems).toEqual(['Shubh Vivah: venue is missing.']);
    expect(findLaunchGaps({ ...content, events })).toContain('Tilak: venue.');
  });
});

describe('mistakes in the content files', () => {
  const vivah = content.events.find((e) => e.id === 'vivah')!;
  it('allows a ceremony past midnight only with an end date', () => {
    const times = { start: '22:00', end: '06:00' };
    expect(eventSchema.safeParse({ ...vivah, ...times }).success).toBe(true);
    expect(eventSchema.safeParse({ ...vivah, ...times, endDate: undefined }).success).toBe(false);
  });
  it('rejects impossible dates and times', () => {
    expect(eventSchema.safeParse({ ...vivah, date: '2027-02-30' }).success).toBe(false);
    expect(eventSchema.safeParse({ ...vivah, start: '25:00' }).success).toBe(false);
  });
  it('rejects repeated ids and unknown venues', () => {
    expect(() => checkReferences({ events: [vivah, vivah], venues: [] })).toThrow('share the id');
    expect(() => checkReferences({ events: [{ ...vivah, venue: 'nowhere' }], venues: [] })).toThrow('nowhere');
  });
});

describe('dates', () => {
  it('names weekdays and times correctly', () => {
    expect(getDateParts('en', '2027-02-27').weekday).toBe('Saturday');
    expect(getDateParts('hi', '2027-02-22').weekday).toBe('सोमवार');
    expect(formatTime('en', '00:05')).toBe('12:05 AM');
    expect(formatTime('hi', '19:30')).toBe('रात्रि 7:30 बजे');
  });
});
