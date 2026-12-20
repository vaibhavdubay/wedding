/**
 * Personal links: /groom/?to=mama.Ramesh.f
 *
 * The value is up to three parts joined by dots: a relation from guests.yaml, a name, and "f" for
 * "and family". Each part is optional. Shared by the pages, the link maker and the tests.
 */

const PART_SEPARATOR = '.';
const FAMILY_MARK = 'f';
const LONGEST_NAME = 40;

/** The forms of address and messages for one language. */
export interface GuestBook {
  /** Message group -> message. */
  messages: Record<string, string>;
  /** Relation, or another spelling of it -> form of address and message group. */
  relations: Record<string, { address: string; group: string }>;
  /** Added after the address when the whole family is invited. */
  familySuffix: string;
  /** Form of address for a guest with no known relation. */
  defaultAddress: string;
}

export interface Guest {
  address: string;
  message: string;
}

/**
 * Keeps letters of any script and simple punctuation, so a link can carry a name and nothing else.
 * @returns an empty string when no letters remain
 */
export function cleanName(name: string): string {
  // \u200c and \u200d are the invisible joiners that some Hindi conjuncts need.
  const cleaned = name.normalize('NFC').replace(/[^\p{L}\p{M}\u200c\u200d .'’&-]/gu, ' ').replace(/\s+/g, ' ').trim();
  return /\p{L}/u.test(cleaned) ? [...cleaned].slice(0, LONGEST_NAME).join('').trim() : '';
}

/**
 * Works out how to greet the guest named in a link.
 * @param guestParam the value of ?to=, already decoded
 * @returns null when the link is missing or names nobody, so the general invitation is shown
 */
export function readGuest(guestParam: string | null, guestBook: GuestBook): Guest | null {
  const parts = (guestParam ?? '').split(PART_SEPARATOR);
  const includesFamily = parts.length > 1 && parts.at(-1) === FAMILY_MARK;
  if (includesFamily) parts.pop();

  const relationKey = parts[0]!.trim().toLowerCase();
  const relation = Object.hasOwn(guestBook.relations, relationKey) ? guestBook.relations[relationKey] : undefined;
  if (relation) parts.shift();
  const name = cleanName(parts.join(PART_SEPARATOR));
  if (!relation && !name) return null;

  const address = (relation?.address ?? guestBook.defaultAddress).replace('{name}', () => name).replace(/\s+/g, ' ').trim();
  return {
    address: includesFamily ? `${address} ${guestBook.familySuffix}` : address,
    message: guestBook.messages[relation?.group ?? 'guest']!,
  };
}

/**
 * Builds the value for ?to=, escaped and ready to put in a link.
 * @returns an empty string when there is neither a relation nor a name
 */
export function writeGuestParam({ relation, name, includesFamily }: { relation: string; name: string; includesFamily: boolean }): string {
  const parts = [relation, cleanName(name)].filter(Boolean);
  if (parts.length && includesFamily) parts.push(FAMILY_MARK);
  return encodeURIComponent(parts.join(PART_SEPARATOR)).replaceAll('%20', '+');
}
