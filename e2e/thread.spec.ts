import { expect, skipOpening, test } from './visit.ts';

for (const [screen, width, height] of [['phone', 390, 800], ['monitor', 2544, 1300]] as const) {
  test(`the thread is never broken on a ${screen}`, async ({ page }) => {
    test.setTimeout(180_000); // The whole page is scrolled, and WebKit draws it without a graphics card here.
    await skipOpening(page);
    await page.setViewportSize({ width, height });
    await page.goto('/groom/');
    const breaks = await page.evaluate(async () => {
      if (!CSS.supports('animation-timeline: view()')) return []; // Without it the whole thread is simply visible.
      document.documentElement.style.scrollBehavior = 'auto';
      const lengths = [...document.querySelectorAll('.hero-cord, .rail, .join')];
      const breaks: string[] = [];
      for (let y = 0; y < document.documentElement.scrollHeight - innerHeight; y += 170) {
        scrollTo(0, y);
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const drawn = lengths.map((length) => {
          const { top, bottom, height } = length.getBoundingClientRect();
          const hidden = Number(/inset\([^ ]+ [^ ]+ ([\d.]+)%/.exec(getComputedStyle(length).clipPath)?.[1] ?? 0) / 100;
          return { top, bottom, end: bottom - height * hidden };
        });
        // Once a length has begun, the one before it must have been drawn to its very end.
        drawn.forEach(({ top, end }, i) => {
          const before = drawn[i - 1];
          if (before && end > top + 3 && before.end < before.bottom - 3) breaks.push(`at ${y}px, before length ${i}`);
        });
      }
      return breaks;
    });
    expect(breaks).toEqual([]);
  });
}
