import { expect, INVITATION_PATHS, skipOpening, test } from './visit.ts';

for (const path of INVITATION_PATHS) {
  test(`${path} fits every screen`, async ({ page }) => {
    await skipOpening(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    for (const width of [320, 360, 390, 430, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      // Decorative layers are clipped on purpose, so only real content is measured.
      const tooWide = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#page *')]
        .filter((element) => !element.closest('svg, .sky, .scenery, .player, .cord') && element.getBoundingClientRect().right > innerWidth + 1)
        .map((element) => element.className || element.tagName));
      expect(tooWide, `wider than a ${width}px screen`).toEqual([]);
    }
  });
}

test('the invitation is readable without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('#opening')).toBeHidden();
  await context.close();
});
