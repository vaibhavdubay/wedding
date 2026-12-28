/** The share and copy buttons. Each stays hidden in a browser that cannot do what it says. */

/** How long a copy button says that it is done, in milliseconds. */
const DONE_TIME = 2500;

export function setUpSharing() {
  for (const button of document.querySelectorAll<HTMLElement>('[data-share]')) {
    button.hidden = !navigator.share;
    button.addEventListener('click', () => {
      // Closing the share sheet counts as an error, and needs no answer.
      navigator.share({ title: document.title, text: button.dataset.text!, url: button.dataset.share! }).catch(() => {});
    });
  }
  for (const button of document.querySelectorAll<HTMLElement>('[data-copy-text]')) {
    if (!navigator.clipboard) continue;
    button.hidden = false;
    const label = button.textContent!;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copyText!);
      } catch {
        // Some browsers inside other apps refuse; the text is shown so that it can be copied by hand.
        prompt(label, button.dataset.copyText);
        return;
      }
      button.textContent = button.dataset.done!;
      setTimeout(() => { button.textContent = label; }, DONE_TIME);
    });
  }
}
