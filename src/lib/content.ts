/** Loads the files in content/, checks them, and answers questions about them. Runs only at build time. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { z } from 'zod';
import { getDateParts, getDateRange, getPagePath, ui } from '../i18n/ui.ts';
import type { CalendarOptions } from './calendar.ts';
import type { GuestBook } from './guest.ts';
import { eventSchema, familySchema, guestsSchema, sideFamilySchema, venueSchema, weddingSchema, type Guests, type People, type WeddingEvent } from './schema.ts';

export type Lang = 'hi' | 'en';
export type View = 'both' | 'groom' | 'bride';
export type Stage = 'draft' | 'live';
export type Contact = NonNullable<z.infer<typeof sideFamilySchema>['contact']>;
export type Content = ReturnType<typeof loadContent>;

/** Reads one content file, and explains in plain words what is wrong with it if it does not fit. */
function readContentFile<Schema extends z.ZodType>(fileName: string, schema: Schema): z.infer<Schema> {
  const result = schema.safeParse(parse(readFileSync(join(process.cwd(), 'content', fileName), 'utf8')));
  if (!result.success) throw new Error(`content/${fileName} has a mistake:\n${z.prettifyError(result.error)}`);
  return result.data;
}

/**
 * Loads every content file.
 * @throws when a file has a mistake or refers to something that does not exist
 */
export function loadContent() {
  const content = {
    wedding: readContentFile('wedding.yaml', weddingSchema),
    families: {
      groom: readContentFile('families/groom.yaml', sideFamilySchema),
      bride: readContentFile('families/bride.yaml', sideFamilySchema),
      both: readContentFile('families/both.yaml', familySchema),
    },
    venues: readContentFile('venues.yaml', z.array(venueSchema)),
    events: readContentFile('events.yaml', z.array(eventSchema))
      .filter((event): event is WeddingEvent => event.date !== null)
      .sort((a, b) => a.date.localeCompare(b.date)),
    guests: readContentFile('guests.yaml', guestsSchema),
  };
  checkReferences(content);
  return content;
}

/** Catches mistakes between files: repeated ids, and events at venues that are not listed. */
export function checkReferences({ events, venues }: Pick<Content, 'events' | 'venues'>) {
  for (const [kind, entries] of Object.entries({ event: events, venue: venues })) {
    const ids = entries.map((entry) => entry.id);
    const repeatedId = ids.find((id, i) => ids.indexOf(id) !== i);
    if (repeatedId) throw new Error(`Two ${kind}s share the id "${repeatedId}".`);
  }
  for (const event of events) {
    if (event.venue && !venues.some((venue) => venue.id === event.venue)) {
      throw new Error(`Event "${event.id}" uses the venue "${event.venue}", which is not in venues.yaml.`);
    }
  }
}

/** The stage set in wedding.yaml, unless the SITE_STAGE environment variable overrides it. */
export function getStage({ wedding }: Content): Stage {
  return weddingSchema.shape.stage.parse(process.env.SITE_STAGE ?? wedding.stage);
}

/** Events for one view, in that side's own words. Live pages never include drafts. */
export function getEventsForView(events: WeddingEvent[], view: View, stage: Stage): WeddingEvent[] {
  return events
    .filter((event) => (view === 'both' || event.sides.includes(view)) && (stage === 'draft' || event.status === 'confirmed'))
    .map((event) => (view === 'both' ? event : { ...event, ...event[view] }));
}

/** The same events gathered into days, in order. */
export function groupByDay(events: WeddingEvent[]): WeddingEvent[][] {
  return [...Map.groupBy(events, ({ date }) => date).values()];
}

/** Everything that must be settled before the live site may be built. */
export function findLaunchProblems({ wedding, families, events, venues }: Content): string[] {
  const needsConfirming = {
    "Groom's name": wedding.groom,
    "Bride's name": wedding.bride,
    'Wedding dates': wedding.dates,
    'Opening shloka': wedding.shloka,
    'Vishnu mangal shloka': wedding.mangal,
    'Ganesha doha': wedding.doha,
    'Invitation couplet': wedding.couplet,
    "Invitation wording (groom's side)": families.groom,
    "Invitation wording (bride's side)": families.bride,
    'Invitation wording (both families)': families.both,
    Vivah: events.find((event) => event.id === 'vivah'),
    // A dated ceremony left as a draft would silently be missing from the live site.
    ...Object.fromEntries(events.map((event) => [event.id === 'vivah' ? 'Vivah' : event.title.en, event])),
  };
  const problems = Object.entries(needsConfirming)
    .filter(([, item]) => item?.status !== 'confirmed')
    .map(([label]) => `${label}: not confirmed.`);

  for (const event of events.filter(({ status }) => status === 'confirmed')) {
    const venue = venues.find(({ id }) => id === event.venue);
    // The others may still be waiting for their place; findLaunchGaps lists them.
    if (!venue && event.id === 'vivah') problems.push(`${event.title.en}: venue is missing.`);
    if (venue && venue.status !== 'confirmed') problems.push(`${event.title.en}: venue is not confirmed.`);
  }
  return problems;
}

/** What guests would miss, but the live site can do without: each of these is simply not shown. */
export function findLaunchGaps({ wedding, families, events }: Content): string[] {
  const gaps = events.flatMap(({ title, start, venue }) => [!start && `${title.en}: start time.`, !venue && `${title.en}: venue.`].filter((gap) => gap !== false));
  for (const side of ['groom', 'bride'] as const) {
    const { people, children, contact } = families[side];
    const missing = {
      grandparents: wedding[side].grandparents, 'WhatsApp or phone contact': contact, "children's names": children.names.length,
      'relatives who welcome (welcoming)': people.welcoming.length, 'brothers, sisters and friends (eager)': people.eager.length,
    };
    gaps.push(...Object.entries(missing).filter(([, value]) => !value).map(([label]) => `${side === 'groom' ? 'Groom' : 'Bride'}'s side: ${label}.`));
  }
  return gaps;
}

/** The people, children's line and sender for one view. The combined view lists both families, groom's side first. */
export function getKin({ groom, bride }: Content['families'], view: View) {
  if (view !== 'both') {
    const { people, children, sender, note, contact } = { groom, bride }[view];
    return { people, children, sender, note, contacts: contact ? [contact] : [] };
  }
  const join = (group: keyof People) => [...groom.people[group], ...bride.people[group]];
  return {
    people: { hosts: join('hosts'), welcoming: join('welcoming'), eager: join('eager'), remembered: join('remembered') },
    children: { line: groom.children.line, names: [...groom.children.names, ...bride.children.names] },
    sender: { address: null, phone: null }, // One card from two homes: neither family's address stands for both.
    note: groom.note,
    contacts: [groom.contact, bride.contact].filter((contact) => contact !== null),
  };
}

/**
 * Everything one invitation shows, ready for the website, its PDF or the patrika.
 * @throws when the live stage is requested before the details are settled
 */
export function getInvitation(lang: Lang, view: View) {
  const content = loadContent();
  const { wedding, families, venues, guests } = content;
  const stage = getStage(content);
  const problems = stage === 'live' ? findLaunchProblems(content) : [];
  if (problems.length) throw new Error(`Not ready to go live:\n- ${problems.join('\n- ')}`);

  // Each family's invitation names its own child first.
  const couple = view === 'bride' ? [wedding.bride, wedding.groom] : [wedding.groom, wedding.bride];
  const events = getEventsForView(content.events, view, stage);
  // The place of the Vivah stands for the whole wedding, in the headings and on the pictures.
  const mainVenueId = events.find(({ id }) => id === 'vivah')?.venue;
  return {
    stage, wedding, venues, couple,
    mainVenue: venues.find(({ id }) => id === mainVenueId),
    family: families[view],
    kin: getKin(families, view),
    names: couple.map((person) => person.first[lang]) as [string, string],
    events,
    guestBook: createGuestBook(guests, lang),
  };
}

/** What every calendar entry of one invitation has in common. */
export function getCalendarOptions({ wedding, venues, names }: ReturnType<typeof getInvitation>, lang: Lang, view: View): CalendarOptions {
  return { lang, venues, couple: `${names[0]} ${ui[lang].with} ${names[1]}`, pageUrl: new URL(getPagePath(lang, view), wedding.site).href };
}

type WeddingFacts = Pick<ReturnType<typeof getInvitation>, 'events' | 'mainVenue' | 'wedding'>;

/** The day of the Vivah itself, set apart from the other days: "Wedding: 27 February". */
export function getWeddingDay({ events, wedding }: WeddingFacts, lang: Lang): string {
  const { day, month } = getDateParts(lang, events.find(({ id }) => id === 'vivah')?.date ?? wedding.dates.last);
  return `${lang === 'hi' ? 'शुभ विवाह' : 'Wedding'}: ${day} ${month}`;
}

/** The day and place of the Vivah in one line. The other ceremonies are held elsewhere, so the place never stands alone. */
export function getWeddingLine(facts: WeddingFacts, lang: Lang): string {
  const { mainVenue } = facts;
  // Without the state and PIN code, which the venue's own section gives.
  const place = mainVenue ? [mainVenue.name[lang], mainVenue.address?.[lang].replace(/,[^,]*$/, '')] : [];
  return [getWeddingDay(facts, lang), ...place].filter(Boolean).join(', ');
}

/** The words that go with a shared link: who, when and where. */
export function getShareMessage(facts: WeddingFacts & { names: [string, string] }, lang: Lang): string {
  const { wedding, names } = facts;
  const invitation = lang === 'hi'
    ? `${names[0]} संग ${names[1]} के शुभ विवाह में आप सपरिवार सादर आमंत्रित हैं।`
    : `You and your family are warmly invited to the wedding of ${names[0]} and ${names[1]}.`;
  return `${invitation}\n${getDateRange(lang, wedding.dates)}\n${getWeddingLine(facts, lang)}`;
}

/**
 * The guest book for one language, with every spelling of each relation.
 * @throws when two relations claim the same spelling
 */
export function createGuestBook({ relations, messages }: Guests, lang: Lang): GuestBook {
  const bySpelling: GuestBook['relations'] = {};
  for (const [relation, { also, address, group }] of Object.entries(relations)) {
    for (const spelling of [relation, ...also]) {
      if (Object.hasOwn(bySpelling, spelling)) throw new Error(`guests.yaml uses "${spelling}" twice.`);
      bySpelling[spelling] = { address: address[lang], group };
    }
  }
  return {
    relations: bySpelling,
    messages: Object.fromEntries(Object.entries(messages).map(([group, message]) => [group, message[lang]])),
    familySuffix: lang === 'hi' ? 'एवं समस्त परिवार' : 'and family',
    defaultAddress: lang === 'hi' ? 'आदरणीय {name}' : 'Dear {name}',
  };
}

/** Serialises data for a script tag; escaping "<" stops any text in it from closing the tag. */
export const toInlineJson = (data: unknown) => JSON.stringify(data).replaceAll('<', '\\u003c');
