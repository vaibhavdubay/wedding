/**
 * Prints the PDFs from the built pages, for three views in two languages: the copy of the website, and the
 * patrika for the post. Runs at the end of "npm run build". The files go to dist/pdf for publishing and to
 * public/pdf, so that the download buttons also work in "npm run dev".
 */
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { getBookPath, getPatrikaPath, getPdfPath, INVITATIONS } from '../src/i18n/ui.ts';
import { openBuiltSite } from './serve-dist.ts';

/** One A4 page of the website's copy, in pixels at 96 to the inch. */
const BOOK_PAGE = { width: 794, height: 1123 };

const { browser, siteUrl, close } = await openBuiltSite();
mkdirSync('dist/pdf', { recursive: true });

try {
  await Promise.all(INVITATIONS.map(async ({ lang, view }) => {
    for (const kind of ['book', 'card'] as const) {
      const path = kind === 'card' ? getPatrikaPath(lang, view) : getBookPath(lang, view);
      const page = await browser.newPage(kind === 'book' ? { viewport: BOOK_PAGE } : {});
      const response = await page.goto(siteUrl + path);
      if (!response?.ok()) throw new Error(`${path} was not built.`);
      await page.emulateMedia({ media: 'print' });

      const { sheetCount, problems } = await page.evaluate(async () => {
        document.documentElement.classList.add('with-paper');
        await document.fonts.ready;
        const EDGE = 24;
        const words = 'h1, h2, h3, p, li, .qr';
        const sheets = [...document.querySelectorAll<HTMLElement>('.sheet, .page')];
        // Each sheet's words must stay clear of its edge, and out of the room kept for a guest's name, message and code.
        const problems = sheets.flatMap((sheet, i) => {
          const limit = sheet.getBoundingClientRect().bottom - EDGE;
          const shown = [...sheet.querySelectorAll<HTMLElement>(words)].map((element) => ({ element, box: element.getBoundingClientRect() })).filter(({ box }) => box.height > 0);
          const places = [...sheet.querySelectorAll('.guest-place, .qr, .scan, .panel--back .scenery')].map((place) => ({ place, box: place.getBoundingClientRect() }));
          return shown.flatMap(({ element, box }) => {
            const about = `"${element.textContent!.trim().slice(0, 30)}" on page ${i + 1}`;
            if (box.bottom > limit) return [`${about} reaches the edge`];
            const isInPlace = places.some(({ place, box: room }) => !place.contains(element)
              && box.bottom > room.top + 1 && box.top < room.bottom - 1 && box.right > room.left + 1 && box.left < room.right - 1);
            // The inner line of a banner is at four fifths of its height.
            const banner = element.closest('.banners li')?.getBoundingClientRect();
            if (banner && !element.matches('li') && box.bottom > banner.top + banner.height * 0.8) return [`${about} does not fit its banner`];
            return isInPlace ? [`${about} enters the room kept for the guest, the picture or the code`] : [];
          });
        });
        // Each picture of a ceremony must stay inside its own panel, and so inside the page's border.
        for (const art of document.querySelectorAll<HTMLElement>('.ceremony .art')) {
          const box = art.getBoundingClientRect();
          const panel = art.closest('.ceremony')!.getBoundingClientRect();
          const isInside = box.left >= panel.left - 1 && box.right <= panel.right + 1 && box.top >= panel.top - 1 && box.bottom <= panel.bottom + 1;
          if (!isInside) problems.push(`the picture for "${art.closest('.ceremony')!.querySelector('h3')!.textContent}" leaves its panel`);
        }
        return { sheetCount: sheets.length, problems };
      });
      if (problems.length) throw new Error(`${path}: ${problems.join('; ')}.`);

      const file = getPdfPath(lang, view, kind);
      const pdf = await page.pdf({ path: join('dist', file), preferCSSPageSize: true, printBackground: true });
      const pageCount = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length;
      if (pageCount !== sheetCount) throw new Error(`${path}: expected ${sheetCount} pages but printed ${pageCount}.`);
      console.log(`${file}: ${pageCount} pages, ${Math.round(pdf.length / 1024)} KB`);
      await page.close();
    }
  }));
} finally {
  await close();
}

rmSync('public/pdf', { recursive: true, force: true });
cpSync('dist/pdf', 'public/pdf', { recursive: true });
