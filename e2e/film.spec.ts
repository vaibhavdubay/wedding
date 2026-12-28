import { expect, test, waitForStillness } from './visit.ts';

test('the film plays, yields to the guest and obeys every control', async ({ page }) => {
  test.setTimeout(120_000); // It watches every scene in turn.
  await page.goto('/groom/');
  await page.click('#untie');
  await expect(page.locator('#opening')).toBeHidden();
  await expect.poll(() => page.evaluate(() => scrollY), { timeout: 15_000 }).toBeGreaterThan(150);
  await page.mouse.wheel(0, 40);
  await expect(page.locator('.player.playing'), 'scrolling by hand pauses the film').toHaveCount(0);

  // Steps through every stop with the next button, as a guest would, until the end.
  const visitedScenes: string[] = [];
  for (let previousPosition = -1; ;) {
    await page.click('#next');
    await waitForStillness(page);
    const position = await page.evaluate(() => scrollY);
    if (position === previousPosition) break;
    previousPosition = position;
    visitedScenes.push(await page.locator('#scene').innerText());
  }
  // A scene taller than the screen rests twice, at its head and at its foot, so each scene is counted once.
  const scenes = visitedScenes.filter((scene, i) => scene !== visitedScenes[i - 1]);
  expect(scenes.slice(-14)).toEqual(['तिलक', 'मांगर माटी', 'मंडप छाजन एवं मातृका पूजन', 'उपनयन संस्कार', 'मेहंदी', 'संगीत',
    'बारात प्रस्थान', 'गठबंधन', 'शुभ विवाह', 'विदाई', 'विवाह स्थल', 'हमारे स्वजन', 'बाल मनुहार', 'प्रतीक्षा']);

  const positionAtEnd = await page.evaluate(() => scrollY);
  await page.click('#prev');
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(positionAtEnd - 50);
  await waitForStillness(page);
  await page.locator('#seek').fill('0');
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.click('#speed');
  await expect(page.locator('#speed')).toHaveText('1.5×');
  await page.click('#sound');
  await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'true');
});

test('every ceremony fits the screen when the film rests on it', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/groom/');
  await page.click('#skip');
  const tooTall = await page.evaluate(() => {
    const freeHeight = innerHeight - document.getElementById('player')!.offsetHeight;
    return [...document.querySelectorAll<HTMLElement>('.frame')].filter((frame) => frame.offsetHeight > freeHeight).map((frame) => frame.dataset.stop);
  });
  expect(tooTall).toEqual([]);
});

for (const [screen, width, height] of [['small phone', 320, 568], ['phone held sideways', 740, 360], ['phone', 390, 844]] as const) {
  test(`the film shows every scene whole on a ${screen}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/bride/');
    await page.click('#skip');
    const unseen = await page.evaluate(async () => {
      const freeHeight = innerHeight - document.getElementById('player')!.offsetHeight;
      const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      // Steps through the film and notes the part of the page each resting place shows.
      const windows: { top: number; bottom: number }[] = [];
      for (let previous = -1; scrollY !== previous;) {
        previous = scrollY;
        windows.push({ top: scrollY, bottom: scrollY + freeHeight });
        document.getElementById('next')!.click();
        for (let frame = 0; frame < 4; frame++) await nextFrame();
      }
      return [...document.querySelectorAll<HTMLElement>('[data-stop]')].flatMap((scene) => {
        const { top, bottom } = scene.getBoundingClientRect();
        const [sceneTop, sceneBottom] = [top + scrollY, bottom + scrollY];
        const seen = (edge: number) => windows.some((view) => view.top <= edge + 2 && edge - 2 <= view.bottom);
        return seen(sceneTop) && seen(sceneBottom) ? [] : [scene.dataset.stop];
      });
    });
    expect(unseen, 'scenes whose top or foot the film never shows').toEqual([]);
  });
}
