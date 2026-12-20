import { expect, test } from './visit.ts';

const SCREENS = { 'small phone': [320, 568], phone: [390, 800], 'phone held sideways': [844, 390], laptop: [1366, 768] } as const;

for (const [name, [width, height]] of Object.entries(SCREENS)) {
  test(`the patrika opens and asks for a side on a ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    for (const selector of ['.patrika', '#untie', '#skip']) await expect(page.locator(selector)).toBeInViewport({ ratio: 0.99 });
    const gap = await page.evaluate(() =>
      document.querySelector('.cover-names')!.getBoundingClientRect().top - document.querySelector('.cover-kicker')!.getBoundingClientRect().bottom);
    expect(gap, 'the thread needs room between the title and the names').toBeGreaterThan(20);

    await page.click('#untie');
    await expect(page.locator('#ask')).toBeFocused();
    const isContained = await page.evaluate(() => {
      const card = document.querySelector('.patrika')!.getBoundingClientRect();
      return [...document.querySelectorAll('.ask, .choice')].every((element) => {
        const { top, bottom } = element.getBoundingClientRect();
        return top >= card.top && bottom <= card.bottom;
      });
    });
    expect(isContained, 'the choices stay inside the patrika').toBe(true);

    await page.click('.choice--bride');
    await page.waitForURL('**/bride/');
    await expect(page.locator('#opening')).toBeHidden();
    await expect(page.locator('#upanayan')).toHaveCount(0);
  });
}

test('the chosen side lasts until the tab is closed', async ({ page, context }) => {
  await page.goto('/');
  await page.click('#untie');
  await expect(page.locator('#ask')).toBeFocused();
  await page.click('.choice--bride');
  await page.waitForURL('**/bride/');
  await page.goto('/');
  await page.waitForURL('**/bride/');

  const newTab = await context.newPage();
  await newTab.goto('/');
  await expect(newTab.locator('#opening')).toBeVisible();
});

test('a family link opens with the keyboard', async ({ page }) => {
  await page.goto('/groom/');
  await expect(page.locator('#untie')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#opening')).toBeHidden();
});
