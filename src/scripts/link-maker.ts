/** The /link/ page: turns the form into a personal link and a personal PDF as the family fills it in. */
import { getPagePath, getPatrikaPath, getPdfPath } from '../i18n/ui';
import type { Lang, View } from '../lib/content';
import { readGuest, writeGuestParam, type GuestBook } from '../lib/guest';
import { setUpPdfButtons } from './pdf-buttons';

interface PageData {
  guestBooks: Record<Lang, GuestBook>;
  couple: Record<Lang, string>;
  /** Address of the published site, so links are right even when made on a preview. */
  site: string;
}

const { guestBooks, couple, site } = JSON.parse(document.getElementById('data')!.textContent!) as PageData;
const form = document.getElementById('form') as HTMLFormElement;
const linkOutput = document.getElementById('link')!;
const copyButtons = [...document.querySelectorAll<HTMLElement>('[data-copy]')].map((button) => ({ button, label: button.textContent! }));

/** Works out everything about the invitation described by the form. */
function readForm() {
  const answers = new FormData(form);
  const lang = answers.get('lang') as Lang;
  const view = answers.get('side') as View;
  const guestParam = writeGuestParam({
    relation: String(answers.get('relation')), name: String(answers.get('name')), includesFamily: answers.has('family'),
  });
  const query = guestParam && `?to=${guestParam}`;
  const path = getPagePath(lang, view) + query;
  return {
    lang, path,
    patrikaPath: getPatrikaPath(lang, view) + query,
    pdfPath: getPdfPath(lang, view),
    invitationUrl: new URL(path, site).href,
    guest: readGuest(new URLSearchParams(`to=${guestParam}`).get('to'), guestBooks[lang]),
  };
}

/** Shows the link, the greeting and the WhatsApp message for the form as it is now. */
function updateResult() {
  const { lang, path, patrikaPath, invitationUrl, guest } = readForm();
  const greeting = guest ? `${guest.address},\n` : '';
  const invitation = lang === 'hi'
    ? `${couple.hi} के शुभ विवाह में आप सादर आमंत्रित हैं:`
    : `You are warmly invited to the wedding of ${couple.en}:`;

  document.getElementById('address')!.textContent = guest?.address ?? '';
  document.getElementById('message')!.textContent = guest?.message ?? '';
  linkOutput.textContent = invitationUrl;
  for (const { button, label } of copyButtons) button.textContent = label;
  (document.getElementById('view') as HTMLAnchorElement).href = path;
  (document.getElementById('patrika') as HTMLAnchorElement).href = patrikaPath;
  (document.getElementById('whatsapp') as HTMLAnchorElement).href =
    `https://wa.me/?text=${encodeURIComponent(`${greeting}${invitation}\n${invitationUrl}`)}`;
}

form.addEventListener('input', updateResult);
form.addEventListener('submit', (event) => event.preventDefault());
for (const { button } of copyButtons) {
  button.addEventListener('click', async () => {
    const address = readForm().invitationUrl + (button.dataset.copy === 'pdf' ? '#pdf' : '');
    try {
      await navigator.clipboard.writeText(address);
      button.textContent = 'कॉपी हो गया';
    } catch {
      // Some in-app browsers block copying, so the link is selected for the family to copy by hand.
      linkOutput.textContent = address;
      getSelection()?.selectAllChildren(linkOutput);
      button.textContent = 'लिंक चुन लिया, अब कॉपी करें';
    }
  });
}
setUpPdfButtons(() => {
  const { lang, pdfPath, invitationUrl, guest } = readForm();
  return { lang, kind: 'book', pdfPath, invitationUrl, guest };
});
updateResult();
