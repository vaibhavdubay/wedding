import { expect, INVITATION_PATHS, skipOpening, test } from './visit.ts';

test('every invitation has its preview picture, status card and calendar', async ({ page, request }) => {
  await skipOpening(page);
  for (const path of INVITATION_PATHS) {
    await page.goto(path);
    const preview = new URL((await page.locator('meta[property="og:image"]').getAttribute('content'))!).pathname;
    const status = (await page.locator('#share a[download]').getAttribute('href'))!;
    for (const image of [preview, status]) expect((await request.get(image)).headers()['content-type'], image).toBe('image/jpeg');
    const calendar = await request.get((await page.locator('#venue a[href$=".ics"]').getAttribute('href'))!);
    expect(await calendar.text(), path).toContain('BEGIN:VCALENDAR');
    for (const link of await page.locator('.event a[href$=".ics"]').all()) {
      const address = (await link.getAttribute('href'))!;
      expect((await request.get(address)).ok(), address).toBe(true);
    }
  }
});

test('the venue leads to the map, and a shared link is the general one', async ({ page }) => {
  await skipOpening(page);
  await page.goto('/groom/?to=mama.Ramesh');
  await page.click('#skip');
  await expect(page.locator('#venue')).toContainText('कमला श्री रिसॉर्ट');
  await expect(page.locator('#venue a[href*="google.com/maps"]')).toBeVisible();
  const message = new URL((await page.locator('#share a[href*="wa.me"]').getAttribute('href'))!).searchParams.get('text')!;
  expect(message).toContain('22–28 फ़रवरी 2027');
  expect(message, 'a guest does not pass on their own name').not.toContain('Ramesh');
  await expect(page.locator('.draft, .pending')).toHaveCount(0);
});
