/**
 * The two things a guest can keep as a PDF, and where each leaves room for the guest's own details.
 *
 *   book  a copy of the website in pages the shape of a phone, for WhatsApp
 *   card  the traditional patrika: four A4 pages, which print as one folded sheet for the post
 *
 * The layouts draw the empty places; src/scripts/guest-pdf.ts fills them in. Everything is in millimetres.
 */
export interface Place {
  /** Counted from 0; -1 is the last page. */
  page: number;
  left: number;
  top: number;
  width: number;
  height: number;
}
export type PrintKind = 'book' | 'card';

export const PRINT_PLACES: Record<PrintKind, { address: Place; message?: Place; qr: Place }> = {
  book: {
    address: { page: 0, left: 8, top: 184, width: 104, height: 21 },
    message: { page: 1, left: 14, top: 108, width: 96, height: 46 },
    qr: { page: -1, left: 40, top: 92, width: 40, height: 40 },
  },
  card: {
    address: { page: 0, left: 37.5, top: 205.6, width: 135, height: 25 },
    qr: { page: -1, left: 84, top: 203.5, width: 42, height: 42 },
  },
};

export const getPlaceStyle = ({ left, top, width, height }: Place) =>
  `position:absolute;left:${left}mm;top:${top}mm;width:${width}mm;height:${height}mm`;
