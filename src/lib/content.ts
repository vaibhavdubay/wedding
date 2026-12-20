/** Loads the files in content/, checks them, and answers questions about them. Runs only at build time. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { z } from 'zod';
import type { GuestBook } from './guest.ts';
import { eventSchema, familySchema, guestsSchema, sideFamilySchema, venueSchema, weddingSchema, type Guests, type People, type WeddingEvent } from './schema.ts';

export type Lang = 'hi' | 'en';
export type View = 'both' | 'groom' | 'bride';
export type Stage = 'draft' | 'live';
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
  };
  const problems = Object.entries(needsConfirming)
    .filter(([, item]) => item?.status !== 'confirmed')
    .map(([label]) => `${label}: not confirmed.`);

  for (const event of events.filter(({ status }) => status === 'confirmed')) {
    const venue = venues.find(({ id }) => id === event.venue);
    if (!event.start) problems.push(`${event.title.en}: start time is missing.`);
    if (!venue) problems.push(`${event.title.en}: venue is missing.`);
    else if (venue.status !== 'confirmed') problems.push(`${event.title.en}: venue is not confirmed.`);
  }
  return problems;
}

/** The people, children's line and sender for one view. The combined view lists both families, groom's side first. */
export function getKin({ groom, bride }: Content['families'], view: View) {
  if (view !== 'both') {
    const { people, children, sender, note } = { groom, bride }[view];
    return { people, children, sender, note };
  }
  const join = (group: keyof People) => [...groom.people[group], ...bride.people[group]];
  return {
    people: { hosts: join('hosts'), welcoming: join('welcoming'), eager: join('eager'), remembered: join('remembered') },
    children: { line: groom.children.line, names: [...groom.children.names, ...bride.children.names] },
    sender: { address: null, phone: null }, // One card from two homes: neither family's address stands for both.
    note: groom.note,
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
  return {
    stage, wedding, venues, couple,
    family: families[view],
    kin: getKin(families, view),
    names: couple.map((person) => person.first[lang]) as [string, string],
    events: getEventsForView(content.events, view, stage),
    guestBook: createGuestBook(guests, lang),
  };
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
