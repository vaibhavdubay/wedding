/** Shared by every browser test: a page that reports its own errors, and a few ways of waiting. */
import { test as base, expect, type Page } from '@playwright/test';
import { getPagePath, INVITATIONS } from '../src/i18n/ui.ts';

export { expect };

/** The address of every invitation. */
export const INVITATION_PATHS = INVITATIONS.map(({ lang, view }) => getPagePath(lang, view));

/** The usual test, which also fails when the page logs an error. */
export const test = base.extend({
  page: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('pageerror', (error) => errors.push(error.message));
    await use(page);
    expect(errors, 'errors on the page').toEqual([]);
  },
});

/** Makes the guest someone who has already opened the general patrika in this visit. */
export const skipOpening = (page: Page) => page.addInitScript(() => {
  if (!sessionStorage.getItem('patrika')) sessionStorage.setItem('patrika', 'open');
});

/** Waits until scrolling has stopped for a third of a second, since each film step starts gently. */
export const waitForStillness = (page: Page) => page.evaluate(async () => {
  for (let stillFrames = 0, previous = -1; stillFrames < 20; previous = scrollY) {
    await new Promise(requestAnimationFrame);
    stillFrames = scrollY === previous ? stillFrames + 1 : 0;
  }
});
