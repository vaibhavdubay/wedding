import { describe, expect, it } from 'vitest';
import { createGuestBook, loadContent } from '../src/lib/content';
import { cleanName, readGuest, writeGuestParam } from '../src/lib/guest';

const { guests } = loadContent();
const hi = createGuestBook(guests, 'hi');
const en = createGuestBook(guests, 'en');
const address = (to: string) => readGuest(to, en)?.address;

describe('personal links', () => {
  it('reads every short form', () => {
    expect(address('mama')).toBe('Dear Mama ji');
    expect(address('mama.Ramesh')).toBe('Dear Ramesh Mama ji');
    expect(address('mama.Ramesh.f')).toBe('Dear Ramesh Mama ji and family');
    expect(address('Dr. Sharma')).toBe('Dear Dr. Sharma');
    expect(readGuest('mama.रमेश', hi)?.address).toBe('आदरणीय रमेश मामाजी');
  });
  it('accepts other spellings and capitals', () => {
    expect(address('Maushi.Sita')).toBe(address('mausi.Sita'));
    expect(address('mausha')).toBe(address('mausa'));
  });
  it('matches the message to the relation', () => {
    expect(readGuest('friend.Amit', en)?.message).toContain('memories');
    expect(readGuest('Amit', en)?.message).toBe(guests.messages.guest.en);
  });
  it('shows the normal invitation when the link has nothing usable', () => {
    for (const to of [null, '', '...', '123', '<>']) expect(readGuest(to, en)).toBeNull();
  });
  it('keeps markup, numbers and built-in object names out', () => {
    expect(cleanName('<img src=x onerror=alert(1)>')).not.toMatch(/[<>=()\d]/);
    expect(address('constructor')).toBe('Dear constructor');
    expect(cleanName('अ'.repeat(90))).toHaveLength(40);
  });
  it('writes links that read back the same', () => {
    const to = writeGuestParam({ relation: 'mama', name: 'रमेश कुमार', includesFamily: true });
    expect(readGuest(new URLSearchParams(`to=${to}`).get('to'), hi)?.address).toBe('आदरणीय रमेश कुमार मामाजी एवं समस्त परिवार');
    expect(writeGuestParam({ relation: 'mama', name: 'Ramesh Kumar', includesFamily: false })).toBe('mama.Ramesh+Kumar');
  });
});
