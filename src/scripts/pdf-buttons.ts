import { makeGuestPdf, type PdfRequest } from './guest-pdf';

/**
 * Brings the PDF buttons to life: data-pdf="download" saves the file, and data-pdf="share" hands it to
 * WhatsApp or any other app. Sharing appears only where the browser can share files.
 * @param getRequest describes the PDF wanted at the moment of the tap
 */
export function setUpPdfButtons(getRequest: () => PdfRequest) {
  const sampleFile = new File([], 'sample.pdf', { type: 'application/pdf' });
  const canShareFiles = navigator.canShare?.({ files: [sampleFile] }) ?? false;
  let latest: { key: string; file: Promise<File> } | undefined;

  /** Makes the PDF, or returns the one already made for the same guest. */
  function getFile(request: PdfRequest) {
    const key = JSON.stringify(request);
    if (latest?.key !== key) latest = { key, file: makeGuestPdf(request) };
    return latest.file;
  }

  for (const button of document.querySelectorAll<HTMLElement>('[data-pdf]')) {
    const isShare = button.dataset.pdf === 'share';
    button.hidden = isShare && !canShareFiles;
    const label = button.textContent!;
    const { busy, ready, failed } = button.dataset as Record<'busy' | 'ready' | 'failed', string>;

    button.addEventListener('click', async (event) => {
      const request = getRequest();
      // The general PDF is an ordinary link, which works even in browsers inside other apps.
      if (!request.guest && button instanceof HTMLAnchorElement) return;
      event.preventDefault();
      if (button.ariaBusy === 'true') return;
      button.ariaBusy = 'true';
      button.textContent = busy;
      try {
        const file = await getFile(request);
        if (isShare) await navigator.share({ files: [file], text: request.invitationUrl });
        else {
          const address = URL.createObjectURL(file);
          Object.assign(document.createElement('a'), { href: address, download: file.name }).click();
          setTimeout(() => URL.revokeObjectURL(address), 60_000);
        }
        button.textContent = label;
      } catch (error) {
        const reason = error instanceof DOMException ? error.name : '';
        // Some phones allow sharing only just after a tap. The file is ready, so a second tap sends it.
        if (reason === 'NotAllowedError') button.textContent = ready;
        else if (reason === 'AbortError') button.textContent = label; // The guest closed the share sheet.
        else {
          latest = undefined;
          button.textContent = failed;
        }
      }
      button.ariaBusy = 'false';
    });
  }
}
