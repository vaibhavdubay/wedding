/**
 * The two things a guest can keep as a PDF, and where each leaves room for the guest's own details.
 *
 *   book  a copy of the website on A4 pages, to share on WhatsApp or print at home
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
    address: { page: 0, left: 35, top: 228, width: 140, height: 22 },
    message: { page: 1, left: 30, top: 104, width: 150, height: 40 },
    qr: { page: -1, left: 146, top: 224, width: 40, height: 40 },
  },
  card: {
    address: { page: 0, left: 37.5, top: 205.6, width: 135, height: 25 },
    qr: { page: -1, left: 84, top: 203.5, width: 42, height: 42 },
  },
};

export const getPlaceStyle = ({ left, top, width, height }: Place) =>
  `position:absolute;left:${left}mm;top:${top}mm;width:${width}mm;height:${height}mm`;
