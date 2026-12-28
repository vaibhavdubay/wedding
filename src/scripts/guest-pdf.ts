/**
 * Makes the PDF for one guest, in the guest's own browser: the copy of the website or the card for the post.
 *
 * The finished general PDF is downloaded and the guest's name, message and link are added to it. The words are
 * drawn by the browser and placed as pictures, because PDF libraries break Hindi matras and conjuncts.
 */
import type { PDFDocument, PDFPage } from 'pdf-lib';
import { ui } from '../i18n/ui';
import { PRINT_PLACES, type Place, type PrintKind } from '../lib/print-places';
import type { Lang } from '../lib/content';
import type { Guest } from '../lib/guest';

export interface PdfRequest {
  lang: Lang;
  kind: PrintKind;
  /** Address of the finished general PDF, from getPdfPath. */
  pdfPath: string;
  /** The guest's own link, which the QR code opens. */
  invitationUrl: string;
  /** Null for the general invitation, which is used as it is. */
  guest: Guest | null;
}

interface TextBlock {
  text: string;
  font: string;
  color: string;
  /** Size of the letters and distance between lines, in millimetres. */
  size: number;
  lineHeight: number;
}

const POINTS_PER_MM = 72 / 25.4;
/** About 300 dots per inch, which prints sharply. */
const PIXELS_PER_MM = 12;
const COLORS = { red: '#a92e26', ink: '#30251f', cardInk: '#8c1c28', sitePaper: '#fff8ec', cardPaper: '#fff8e6' };
const CARD_TITLE = "'Amita', 'Tiro Devanagari Hindi', serif";
const FONTS: Record<Lang, { display: string; body: string }> = {
  hi: { display: "'Tiro Devanagari Hindi', serif", body: "'Noto Sans Devanagari Variable', 'Alegreya Sans', sans-serif" },
  en: { display: "'Cormorant Garamond', 'Tiro Devanagari Hindi', serif", body: "'Alegreya Sans', 'Noto Sans Devanagari Variable', sans-serif" },
};

/** Draws centred, wrapped text into a picture the size of a place, see-through unless it must cover something. */
async function drawText(place: Place, blocks: TextBlock[], paper?: string): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = place.width * PIXELS_PER_MM;
  canvas.height = place.height * PIXELS_PER_MM;
  const context = canvas.getContext('2d')!;
  if (paper) {
    context.fillStyle = paper;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.textAlign = 'center';
  context.textBaseline = 'middle';

  const lines: { text: string; block: TextBlock }[] = [];
  const setFont = ({ size, font }: TextBlock) => { context.font = `${size * PIXELS_PER_MM}px ${font}`; };
  for (const block of blocks) {
    setFont(block);
    await document.fonts.load(context.font, block.text);
    let line = '';
    for (const word of block.text.split(' ')) {
      const longerLine = line ? `${line} ${word}` : word;
      if (line && context.measureText(longerLine).width > canvas.width) {
        lines.push({ text: line, block });
        line = word;
      } else line = longerLine;
    }
    lines.push({ text: line, block });
  }

  // Text too tall for its place, from a very long name, is made smaller as a whole.
  const textHeight = lines.reduce((sum, { block }) => sum + block.lineHeight, 0);
  const scale = Math.min(1, place.height / textHeight);
  context.translate(canvas.width / 2, (canvas.height - textHeight * scale * PIXELS_PER_MM) / 2);
  context.scale(scale, scale);
  let top = 0;
  for (const { text, block } of lines) {
    setFont(block);
    context.fillStyle = block.color;
    context.fillText(text, 0, (top + block.lineHeight / 2) * PIXELS_PER_MM);
    top += block.lineHeight;
  }
  return canvas.toDataURL('image/png');
}

const getPage = (pdf: PDFDocument, place: Place): PDFPage => pdf.getPages().at(place.page)!;

/** Puts a picture into its place. PDF pages are measured in points from the bottom left. */
async function placePicture(pdf: PDFDocument, place: Place, picture: string) {
  const page = getPage(pdf, place);
  page.drawImage(await pdf.embedPng(picture), {
    x: place.left * POINTS_PER_MM,
    y: page.getHeight() - (place.top + place.height) * POINTS_PER_MM,
    width: place.width * POINTS_PER_MM,
    height: place.height * POINTS_PER_MM,
  });
}

/**
 * Makes the PDF file for a guest, ready to download or share.
 * @throws when the general PDF cannot be downloaded
 */
export async function makeGuestPdf({ lang, kind, pdfPath, invitationUrl, guest }: PdfRequest): Promise<File> {
  const response = await fetch(pdfPath);
  if (!response.ok) throw new Error(`${pdfPath} is missing.`);
  const generalPdf = await response.arrayBuffer();
  const pdfName = pdfPath.split('/').at(-1)!.replace('.pdf', '');
  if (!guest) return new File([generalPdf], `${pdfName}.pdf`, { type: 'application/pdf' });

  // Loaded only now, so guests who never ask for a PDF do not download the tools for it.
  const [{ PDFDocument, PDFDict, PDFHexString, PDFName, PDFString }, { default: QRCode }] = await Promise.all([import('pdf-lib'), import('qrcode')]);
  const pdf = await PDFDocument.load(generalPdf);
  const { address, message, qr } = PRINT_PLACES[kind];
  const { display, body } = FONTS[lang];
  const isCard = kind === 'card';

  await placePicture(pdf, address, isCard
    // Opaque, because this covers the lines for writing a name by hand.
    ? await drawText(address, [{ text: guest.address, font: CARD_TITLE, color: COLORS.cardInk, size: 7, lineHeight: 10.6 }], COLORS.cardPaper)
    // Opaque too: the general copy has a welcome for everyone in this place.
    : await drawText(address, [
      { text: ui[lang].to, font: body, color: COLORS.ink, size: 4, lineHeight: 6.5 },
      { text: guest.address, font: display, color: COLORS.red, size: 7, lineHeight: 10 },
    ], COLORS.sitePaper));
  if (message) {
    await placePicture(pdf, message, await drawText(message, [
      { text: guest.address, font: display, color: COLORS.red, size: 5.6, lineHeight: 9.5 },
      { text: guest.message, font: body, color: COLORS.ink, size: 4.2, lineHeight: 7.6 },
    ], COLORS.sitePaper));
  }
  // An opaque background, because this one covers the general code.
  const qrCode = await QRCode.toDataURL(invitationUrl, { margin: 0, width: 1000, color: { dark: '#5a1822', light: isCard ? COLORS.cardPaper : COLORS.sitePaper } });
  await placePicture(pdf, qr, qrCode);

  // The link to the general invitation becomes the guest's own; the others, such as the map, stay as they are.
  const generalUrl = invitationUrl.split('?')[0];
  for (const annotation of getPage(pdf, qr).node.Annots()?.asArray() ?? []) {
    const action = pdf.context.lookup(annotation, PDFDict).lookupMaybe(PDFName.of('A'), PDFDict);
    const address = action?.lookupMaybe(PDFName.of('URI'), PDFString, PDFHexString)?.decodeText();
    if (address === generalUrl) action!.set(PDFName.of('URI'), PDFString.of(invitationUrl));
  }

  const guestName = guest.address.replace(/[^\p{L}\p{M}]+/gu, '-').replace(/^-|-$/g, '');
  return new File([await pdf.save() as Uint8Array<ArrayBuffer>], `${pdfName}-${guestName}.pdf`, { type: 'application/pdf' });
}
