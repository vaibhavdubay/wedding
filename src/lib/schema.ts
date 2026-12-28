import { z } from 'zod';

const status = z.enum(['draft', 'confirmed']);
const text = z.strictObject({ hi: z.string().min(1), en: z.string().min(1) });
const date = z.iso.date();
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use 24-hour time, e.g. 19:30').nullable();
const person = z.strictObject({ status, first: text, full: text, grandparents: text.nullable(), parents: text.nullable(), home: text.nullable() });
const verse = z.strictObject({ status, text: z.string().min(1) });

export const weddingSchema = z.strictObject({
  stage: z.enum(['draft', 'live']),
  site: z.url(),
  groom: person,
  bride: person,
  dates: z.strictObject({ status, first: date, last: date }),
  shloka: verse,
  mangal: verse,
  doha: verse,
  couplet: verse,
});

/** Wording shared by every view. */
export const familySchema = z.strictObject({
  status, familyName: text, invitation: text,
  card: z.strictObject({ salutation: text, opening: text, request: text }),
});

const names = z.array(text);
/** One side's own page also names its people. */
export const sideFamilySchema = familySchema.extend({
  people: z.strictObject({ hosts: names, welcoming: names, eager: names, remembered: names }),
  children: z.strictObject({ line: text, names }),
  sender: z.strictObject({ address: text.nullable(), phone: z.string().nullable() }),
  note: text.nullable(),
  contact: z.strictObject({ name: text, phone: z.string().regex(/^\+\d[\d ]{9,16}$/, 'Start with the country code, e.g. +91 98765 43210') }).nullable(),
});

export const venueSchema = z.strictObject({
  id: z.string(), status, name: text, address: text.optional(), mapUrl: z.url().optional(),
  travel: z.array(z.strictObject({ by: z.enum(['train', 'air', 'road']), text })).optional(),
});

const sideWording = z.strictObject({ title: text.optional(), text: text.optional(), rites: z.array(text).optional() }).optional();

export const eventSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9-]+$/),
  status, date: date.nullable(), endDate: date.optional(), tithi: text.nullable(), part: z.enum(['morning', 'noon', 'evening', 'night']).nullable().default(null), start: time, end: time,
  venue: z.string().nullable(),
  sides: z.array(z.enum(['groom', 'bride'])).min(1),
  light: z.enum(['morning', 'earth', 'turmeric', 'saffron', 'leaf', 'dusk', 'fire', 'dawn', 'henna', 'sangeet', 'rose', 'royal']),
  thread: z.enum(['mauli', 'janeu', 'gathbandhan']),
  emblem: z.enum(['tilak', 'mati', 'haldi', 'upanayan', 'mandap', 'baraat', 'havan', 'doli',
    'mehndi', 'sangeet', 'rings', 'scroll', 'ganesh', 'granth', 'bhaat', 'griha', 'feast', 'shagun']),
  title: text, text, rites: z.array(text), groom: sideWording, bride: sideWording,
}).refine((e) => {
  if (!e.date) return true;
  const end = e.endDate ?? e.date;
  return end > e.date || (end === e.date && (!e.start || !e.end || e.end > e.start));
}, 'The event ends before it starts. If it runs past midnight, set endDate.');

const group = z.enum(['elder', 'sibling', 'friend', 'child', 'guru', 'guest']);
const key = z.string().regex(/^[a-z-]+$/);
export const guestsSchema = z.strictObject({
  messages: z.record(group, text),
  relations: z.record(key, z.strictObject({ group, label: text, address: text, also: z.array(key).default([]) })),
});

export type Guests = z.infer<typeof guestsSchema>;
export type Wedding = z.infer<typeof weddingSchema>;
export type Person = z.infer<typeof person>;
export type Family = z.infer<typeof familySchema>;
export type People = z.infer<typeof sideFamilySchema>['people'];
export type Venue = z.infer<typeof venueSchema>;
/** A ceremony that has its date, and so is shown. */
export type WeddingEvent = z.infer<typeof eventSchema> & { date: string };
