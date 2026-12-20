/** Photographs the opening and every stop of the film, for looking at by eye. Saved in e2e/screens/. */
import type { Page } from '@playwright/test';
import { test, waitForStillness } from './visit.ts';

const DEVICES = { phone: [390, 844], sideways: [844, 390], tablet: [820, 1180], laptop: [1366, 768] } as const;

for (const [device, [width, height]] of Object.entries(DEVICES)) {
  test(`photographs on a ${device}`, async ({ page }) => {
    test.setTimeout(90_000);
    let photoCount = 0;
    const takePhoto = (target: Page = page) =>
      target.screenshot({ path: `e2e/screens/${device}/${String(++photoCount).padStart(2, '0')}.png` });

    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.waitForTimeout(800);
    await takePhoto();
    await page.click('#untie');
    await page.waitForTimeout(5000);
    await takePhoto();

    await page.goto('/groom/?to=mama.Ramesh.f');
    await page.click('#untie');
    await page.waitForTimeout(1900);
    await takePhoto();
    await page.locator('#opening').waitFor({ state: 'hidden' });
    await page.click('#play');
    await page.waitForTimeout(3600);
    await takePhoto();
    for (let previousPosition = -1; ;) {
      await page.click('#next');
      await waitForStillness(page);
      const position = await page.evaluate(() => scrollY);
      if (position === previousPosition) break;
      previousPosition = position;
      await takePhoto();
    }
    await page.goto('/groom/patrika/?to=mama.Ramesh.f');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: `e2e/screens/${device}/patrika.png`, fullPage: true });
    await page.goto('/link/');
    await page.screenshot({ path: `e2e/screens/${device}/link.png`, fullPage: true });
  });
}
