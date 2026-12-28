/**
 * Photographs the preview and the status card of each invitation from the built pages. Runs in "npm run build".
 * The files go to dist/images for publishing and to public/images, so that they also work in "npm run dev".
 */
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { getImagePath, getPosterPath, INVITATIONS, type ImageKind } from '../src/i18n/ui.ts';
import { openBuiltSite } from './serve-dist.ts';

/** WhatsApp leaves out the preview of a link when its picture is heavier than this. */
const HEAVIEST_PREVIEW_KB = 300;

const { browser, siteUrl, close } = await openBuiltSite();
mkdirSync('dist/images', { recursive: true });
try {
  await Promise.all(INVITATIONS.map(async ({ lang, view }) => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 1000 } });
    const response = await page.goto(siteUrl + getPosterPath(lang, view));
    if (!response?.ok()) throw new Error(`${getPosterPath(lang, view)} was not built.`);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    for (const kind of ['preview', 'status'] as ImageKind[]) {
      const poster = page.locator(`[data-image=${kind}]`);
      const isCut = await poster.evaluate((element) => element.scrollHeight > element.clientHeight + 1 || element.scrollWidth > element.clientWidth + 1
        // The words above the couple on the status card must end before the night begins.
        || [...element.querySelectorAll('.poster-place')].some((place) => place.getBoundingClientRect().bottom > element.querySelector('.poster-night')!.getBoundingClientRect().top));
      const file = getImagePath(lang, view, kind);
      if (isCut) throw new Error(`${file}: the words do not fit the picture.`);
      const image = await poster.screenshot({ path: join('dist', file), type: 'jpeg', quality: 86 });
      const size = Math.round(image.length / 1024);
      if (kind === 'preview' && size > HEAVIEST_PREVIEW_KB) throw new Error(`${file} is ${size} KB, too heavy for WhatsApp.`);
      console.log(`${file}: ${size} KB`);
    }
    await page.close();
  }));
} finally {
  await close();
}
rmSync('public/images', { recursive: true, force: true });
cpSync('dist/images', 'public/images', { recursive: true });
