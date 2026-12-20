import { expect, skipOpening, test } from './visit.ts';

test('a personal link greets the guest and stays personal', async ({ page }) => {
  await skipOpening(page);
  await page.goto('/groom/?to=mama.Ramesh.f');
  await expect(page.locator('.cover-to').first()).toContainText('Ramesh मामाजी');
  await page.click('#skip');
  await expect(page.locator('#opening')).toBeHidden();
  await expect(page.locator('.personal')).toContainText('आशीर्वाद');
  await expect(page.locator('.player.playing'), 'the film waits when the opening is skipped').toHaveCount(0);

  await page.click('.lang');
  await page.waitForURL('**/en/groom/?to=mama.Ramesh.f');
  await expect(page.locator('.personal')).toContainText('Dear Ramesh Mama ji and family');
  await expect(page.locator('#opening')).toBeHidden();
});

test('a very long name stays clear of the thread', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(`/?to=mausi.${'Maheshwari+'.repeat(5)}.f`);
  const overlap = await page.evaluate(() =>
    document.querySelector('.cover-to')!.getBoundingClientRect().bottom - document.querySelector('.bow')!.getBoundingClientRect().top);
  expect(overlap).toBeLessThanOrEqual(2);
});

test('the link page writes the link and the WhatsApp message', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/link/');
  await page.selectOption('[name=relation]', 'mausi');
  await page.fill('[name=name]', 'Sunita');
  await page.check('[name=side][value="bride"]');
  await expect(page.locator('#link')).toHaveText(/\/bride\/\?to=mausi\.Sunita$/);
  const whatsappLink = new URL((await page.locator('#whatsapp').getAttribute('href'))!);
  expect(whatsappLink.searchParams.get('text')).toContain('आदरणीय Sunita मौसीजी');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'fits the screen').toBe(true);
});
