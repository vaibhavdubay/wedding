import type { Lang } from '../lib/content';
import { readGuest, type Guest } from '../lib/guest';
import type { PrintKind } from '../lib/print-places';
import type { PdfRequest } from './guest-pdf';

const SMALLEST_COVER_TEXT = 10;

interface PersonalLink {
  /** The raw ?to= value. */
  guestParam: string;
  guest: Guest;
}

/**
 * Fills in the guest's name and message when the page was opened from a personal link,
 * and keeps the link personal when the guest changes side or language.
 * @returns the raw ?to= value with the guest it names, or null when the invitation is the general one
 */
export function personalisePage(): PersonalLink | null {
  const guestParam = new URLSearchParams(location.search).get('to');
  const guest = readGuest(guestParam, JSON.parse(document.getElementById('guests')!.textContent!));
  if (!guestParam || !guest) return null;

  // data-guest="address" and "message" receive text; other values only mark wrappers to reveal.
  for (const element of document.querySelectorAll<HTMLElement>('[data-guest]')) {
    const field = element.dataset.guest;
    if (field === 'address' || field === 'message') element.textContent = guest[field];
    element.hidden = false;
  }

  // The cover has room for one line, so a long name is set smaller to fit.
  for (const line of document.querySelectorAll<HTMLElement>('.cover-to')) {
    if (line.scrollWidth <= line.clientWidth) continue;
    const fittingSize = (parseFloat(getComputedStyle(line).fontSize) * line.clientWidth) / line.scrollWidth;
    line.style.fontSize = `${Math.max(SMALLEST_COVER_TEXT, fittingSize)}px`;
  }

  for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-side], [data-keep-guest]')) {
    link.search = new URLSearchParams({ to: guestParam }).toString();
  }
  return { guestParam, guest };
}

/** Describes the invitation on this page for the PDF buttons. The canonical link holds its public address. */
export function describeInvitation(personal: PersonalLink | null, kind: PrintKind): PdfRequest {
  const invitationUrl = new URL(document.querySelector<HTMLLinkElement>('link[rel="canonical"]')!.href);
  if (personal) invitationUrl.searchParams.set('to', personal.guestParam);
  return {
    lang: document.documentElement.lang as Lang,
    kind,
    pdfPath: new URL(document.querySelector<HTMLAnchorElement>('a[data-pdf="download"]')!.href).pathname,
    invitationUrl: invitationUrl.href,
    guest: personal?.guest ?? null,
  };
}
