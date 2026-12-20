/** The card for the post: adds the guest's own details and runs the download, share and print buttons. */
import { setUpPdfButtons } from './pdf-buttons';
import { describeInvitation, personalisePage } from './personalise';

const personal = personalisePage();
const invitation = describeInvitation(personal, 'card');
setUpPdfButtons(() => invitation);
document.getElementById('print')!.addEventListener('click', () => print());

if (personal) {
  document.querySelector<HTMLAnchorElement>('.scan a')!.href = invitation.invitationUrl;
  void import('qrcode').then(async ({ default: QRCode }) => {
    document.querySelector('.qr')!.innerHTML =
      await QRCode.toString(invitation.invitationUrl, { type: 'svg', margin: 0, color: { dark: '#7a1622', light: '#0000' } });
  });
}
