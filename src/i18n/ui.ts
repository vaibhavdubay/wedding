/** Interface wording and formatting. Wedding content belongs in content/, not here. */
import type { Lang, View } from '../lib/content';
import type { PrintKind } from '../lib/print-places';

export const ui = {
  hi: {
    invocation: '॥ श्री गणेशाय नमः ॥', wedding: 'शुभ विवाह', with: 'संग',
    untie: 'धागा खोलिए', skip: 'सीधे निमंत्रण देखें',
    ask: 'आप किस पक्ष से पधार रहे हैं?',
    groom: 'वर पक्ष', bride: 'वधू पक्ष', both: 'दोनों परिवार',
    other: 'English', events: 'मंगल कार्यक्रम', units: { days: 'दिन', hours: 'घंटे', minutes: 'मिनट', seconds: 'सेकंड' }, today: 'आज से शुभारंभ',
    draft: 'मसौदा', unconfirmed: 'पुष्टि शेष', close: 'आपकी प्रतीक्षा रहेगी', scan: 'पूरा निमंत्रण देखने के लिए स्कैन करें',
    patrika: 'विवाह पत्रिका', viewPatrika: 'डाक वाली पत्रिका देखें', print: 'प्रिंट करें', fullInvitation: 'पूरा निमंत्रण', signOff: 'विनीत',
    mangal: 'मंगलाचरण', start: 'शुभारंभ', letter: 'निमंत्रण', glance: 'कार्यक्रम एक दृष्टि में', welcomeAll: 'आप सपरिवार सादर आमंत्रित हैं', knot: 'गठबंधन', end: 'प्रतीक्षा',
    player: { name: 'निमंत्रण को फ़िल्म की तरह देखें', seek: 'दृश्य आगे-पीछे करें', play: 'चलाएँ', pause: 'रोकें', prev: 'पिछला दृश्य', next: 'अगला दृश्य', speed: 'गति', sound: 'संगीत', flowers: 'पुष्प वर्षा करें' },
    pdf: { download: 'PDF डाउनलोड करें', share: 'PDF भेजिए', busy: 'PDF बन रहा है…', ready: 'PDF तैयार है, भेजिए', failed: 'PDF नहीं बना, फिर दबाइए' },
    to: 'सेवा में', from: 'की ओर से',
    sameDay: 'इसी दिन', parts: { morning: 'प्रातः', noon: 'दोपहर', evening: 'सायं', night: 'रात्रि' },
    family: 'हमारे स्वजन', children: 'बाल मनुहार',
    people: { hosts: 'विनीत', welcoming: 'स्वागताकांक्षी', eager: 'दर्शनाभिलाषी', remembered: 'स्वर्ग से आशीर्वाद' },
    lineage: {
      groom: { honorific: 'चि.', grandparents: 'सुपौत्र', parents: 'सुपुत्र', home: 'निवास' },
      bride: { honorific: 'आयु.', grandparents: 'सुपौत्री', parents: 'सुपुत्री', home: 'निवास' },
    },
    cardEvents: 'मांगलिक कार्यक्रम', addressee: 'श्रीमान / श्रीमती', sender: 'प्रेषक', phone: 'मो.', weddingVenue: 'विवाह स्थल',
    affection: '{family} का सस्नेह आमंत्रण', andFamily: 'एवं समस्त {family}',
    howToPrint: 'A4 काग़ज़ पर छापें। डाक के लिए PDF को Booklet (दोनों ओर) छापकर बीच से मोड़ दें।',
    time: 'समय', venue: 'स्थान', map: 'नक्शा देखें',
    venueTitle: 'विवाह स्थल', directions: 'रास्ता देखिए', copyAddress: 'पता कॉपी करें',
    travel: { train: 'रेल:', air: 'हवाई मार्ग:', road: 'सड़क:' },
    addToCalendar: 'सभी तिथियाँ कैलेंडर में जोड़ें',
    share: { title: 'यह निमंत्रण साझा करें', keep: 'सहेजकर रखिए', whatsapp: 'WhatsApp पर भेजिए', more: 'साझा करें', copy: 'लिंक कॉपी करें', copied: 'कॉपी हो गया', status: 'WhatsApp स्टेटस कार्ड' },
    rsvp: { title: 'अपने आने की सूचना दीजिए', button: 'WhatsApp पर बताइए', message: 'जय श्री गणेश! वैभव एवं प्रिया के विवाह में हम अवश्य आएँगे। अतिथियों की संख्या: ' },
    shortcuts: { name: 'सीधे देखिए', family: 'परिवार', share: 'साझा करें' },
  },
  en: {
    invocation: '॥ श्री गणेशाय नमः ॥', wedding: 'Shubh Vivah', with: 'with',
    untie: 'Untie the thread', skip: 'Go straight to the invitation',
    ask: 'Whose side are you joining us from?',
    groom: "Groom's side", bride: "Bride's side", both: 'Both families',
    other: 'हिन्दी', events: 'The ceremonies', units: { days: 'days', hours: 'hours', minutes: 'minutes', seconds: 'seconds' }, today: 'The celebrations have begun',
    draft: 'Draft', unconfirmed: 'To be confirmed', close: 'We look forward to welcoming you', scan: 'Scan to see the full invitation',
    patrika: 'Wedding patrika', viewPatrika: 'See the printed card', print: 'Print', fullInvitation: 'Full invitation', signOff: 'With warm regards',
    mangal: 'Mangalacharan', start: 'The beginning', letter: 'The invitation', glance: 'The celebrations at a glance', welcomeAll: 'You and your family are warmly invited', knot: 'Gathbandhan', end: 'Until then',
    player: { name: 'Watch the invitation like a film', seek: 'Move through the scenes', play: 'Play', pause: 'Pause', prev: 'Previous scene', next: 'Next scene', speed: 'Speed', sound: 'Music', flowers: 'Shower flowers' },
    pdf: { download: 'Download the PDF', share: 'Share the PDF', busy: 'Making the PDF…', ready: 'PDF ready, tap to share', failed: 'That did not work, tap to retry' },
    to: 'To', from: '',
    sameDay: 'Same day', parts: { morning: 'morning', noon: 'afternoon', evening: 'evening', night: 'night' },
    family: 'Our families', children: 'From the children',
    people: { hosts: 'With regards from', welcoming: 'Waiting to welcome you', eager: 'Looking forward to seeing you', remembered: 'With blessings from heaven' },
    lineage: {
      groom: { honorific: 'Chi.', grandparents: 'Grandson of', parents: 'Son of', home: 'From' },
      bride: { honorific: 'Ayu.', grandparents: 'Granddaughter of', parents: 'Daughter of', home: 'From' },
    },
    cardEvents: 'The ceremonies', addressee: 'Shri / Shrimati', sender: 'From', phone: 'Mob.', weddingVenue: 'Wedding venue',
    affection: 'With love from {family}', andFamily: 'and {family}',
    howToPrint: 'Print on A4 paper. For the post, print the PDF as a booklet on both sides and fold it down the middle.',
    time: 'Time', venue: 'Venue', map: 'Open map',
    venueTitle: 'The wedding venue', directions: 'Get directions', copyAddress: 'Copy the address',
    travel: { train: 'By train:', air: 'By air:', road: 'By road:' },
    addToCalendar: 'Add all dates to calendar',
    share: { title: 'Share this invitation', keep: 'Keep a copy', whatsapp: 'Send on WhatsApp', more: 'Share', copy: 'Copy the link', copied: 'Copied', status: 'WhatsApp status card' },
    rsvp: { title: 'Let us know you are coming', button: 'Reply on WhatsApp', message: 'We will be there for the wedding of Vaibhav and Priya! Number of guests: ' },
    shortcuts: { name: 'Go straight to', family: 'Families', share: 'Share' },
  },
} as const;

/** The address of a page, for example /en/groom/. Hindi and the combined view are the defaults. */
export function getPagePath(lang: Lang, view: View) {
  return `${lang === 'en' ? '/en' : ''}/${view === 'both' ? '' : `${view}/`}`;
}

/** The address of the card for the post, for example /groom/patrika/. */
export const getPatrikaPath = (lang: Lang, view: View) => `${getPagePath(lang, view)}patrika/`;

/** The address of the pages the website's own PDF is printed from, for example /groom/book/. */
export const getBookPath = (lang: Lang, view: View) => `${getPagePath(lang, view)}book/`;

/** The page the preview and the status card are photographed from, for example /groom/poster/. */
export const getPosterPath = (lang: Lang, view: View) => `${getPagePath(lang, view)}poster/`;

/** The calendar file with every ceremony of one invitation. */
export const getCalendarPath = (lang: Lang, view: View) => `${getPagePath(lang, view)}calendar.ics`;

/** The picture beside a shared link, and the card for a WhatsApp status. Made by scripts/make-images.ts. */
export type ImageKind = 'preview' | 'status';
export const getImagePath = (lang: Lang, view: View, kind: ImageKind) => `/images/vaibhav-priya-${kind}-${view}-${lang}.jpg`;

/** Every invitation: each view in each language. */
export const INVITATIONS = (['hi', 'en'] as Lang[]).flatMap((lang) =>
  (['both', 'groom', 'bride'] as View[]).map((view) => ({ lang, view })));

/** The address of a finished PDF, made by scripts/make-pdfs.ts: the copy of the website, or the card for the post. */
export function getPdfPath(lang: Lang, view: View, kind: PrintKind = 'book') {
  return `/pdf/vaibhav-priya-${kind === 'card' ? 'patrika-' : ''}${view}-${lang}.pdf`;
}

/** Astro's list of pages for a [...path] route that has one page per invitation. */
export function getInvitationRoutes() {
  return INVITATIONS.map(({ lang, view }) => ({
    params: { path: getPagePath(lang, view).replace(/^\/|\/$/g, '') || undefined },
    props: { lang, view },
  }));
}

/** Splits a YYYY-MM-DD date into displayable parts. Uses UTC throughout, so the day never shifts. */
export function getDateParts(lang: Lang, isoDate: string) {
  const formatter = new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN-u-nu-latn' : 'en-IN', {
    timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric', weekday: 'long',
  });
  const parts = Object.fromEntries(formatter.formatToParts(new Date(`${isoDate}T00:00:00Z`)).map(({ type, value }) => [type, value]));
  return parts as Record<'day' | 'month' | 'year' | 'weekday', string>;
}

/** The days of the celebrations, which fall in one month: "22–28 February 2027". */
export function getDateRange(lang: Lang, { first, last }: { first: string; last: string }) {
  const { day, month, year } = getDateParts(lang, last);
  return `${getDateParts(lang, first).day}–${day} ${month} ${year}`;
}

/** Formats a 24-hour time the way it is spoken: "रात्रि 7:30 बजे" or "7:30 PM". */
export function formatTime(lang: Lang, time: string) {
  const [hour, minute] = time.split(':') as [string, string];
  const hour24 = Number(hour);
  const clockTime = `${hour24 % 12 || 12}:${minute}`;
  if (lang === 'en') return `${clockTime} ${hour24 < 12 ? 'AM' : 'PM'}`;
  const partsOfDay: [until: number, name: string][] = [[4, 'रात्रि'], [12, 'प्रातः'], [16, 'दोपहर'], [19, 'सायं'], [24, 'रात्रि']];
  return `${partsOfDay.find(([until]) => hour24 < until)![1]} ${clockTime} बजे`;
}
