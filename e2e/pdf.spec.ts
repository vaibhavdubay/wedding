import { readFile } from 'node:fs/promises';
import type { Download } from '@playwright/test';
import { PDFDict, PDFDocument, PDFName, PDFString } from 'pdf-lib';
import { expect, INVITATION_PATHS, skipOpening, test } from './visit.ts';

/** Opens a downloaded PDF and finds the addresses one page links to, the last page unless told otherwise. */
async function readPdf(download: Download, linkPage = -1) {
  const pdf = await PDFDocument.load(await readFile(await download.path()));
  const pages = pdf.getPages();
  const links = pages.at(linkPage)!.node.Annots()!.asArray()
    .map((annotation) => pdf.context.lookup(annotation, PDFDict).lookup(PDFName.of('A'), PDFDict).lookup(PDFName.of('URI'), PDFString).asString());
  return { pageCount: pages.length, links };
}

test('every invitation offers its general PDF', async ({ page, request }) => {
  await skipOpening(page);
  for (const path of INVITATION_PATHS) {
    await page.goto(path);
    const pdf = await request.get((await page.locator('[data-pdf=download]').getAttribute('href'))!);
    expect(pdf.headers()['content-type'], path).toBe('application/pdf');
  }
});

test('the link page makes a PDF for one guest', async ({ page }) => {
  await page.goto('/link/');
  await page.selectOption('[name=relation]', 'mama');
  await page.fill('[name=name]', 'रमेश');
  await page.check('[name=family]');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('[data-pdf=download]')]);
  expect(download.suggestedFilename()).toBe('vaibhav-priya-groom-hi-आदरणीय-रमेश-मामाजी-एवं-समस्त-परिवार.pdf');
  const { pageCount, links } = await readPdf(download);
  expect(pageCount, 'A4 pages: cover, letter, four pages of ceremonies, and the families with the closing').toBe(7);
  expect(links.filter((link) => !link.includes('google.com/maps')), 'only the link to the invitation is personal').toEqual([(await page.locator('#link').innerText()).trim()]);
  expect(links, 'the map to the venue is kept').toHaveLength(2);
  await expect(page.locator('[data-pdf=download]')).toHaveAttribute('aria-busy', 'false');
});

test('a PDF link downloads the guest’s own PDF at once', async ({ page }) => {
  const arrival = page.waitForEvent('download');
  await page.goto('/en/bride/?to=friend.Amit#pdf');
  const download = await arrival;
  expect(download.suggestedFilename()).toBe('vaibhav-priya-bride-en-Dear-friend-Amit.pdf');
  expect((await readPdf(download)).links).toContainEqual(expect.stringMatching(/\/en\/bride\/\?to=friend\.Amit$/));
  await expect(page.locator('#opening')).toBeHidden();
});

test('the share button hands over the PDF, and a second tap works when the phone asks for one', async ({ page }) => {
  await skipOpening(page);
  // Test browsers have no share sheet, so this stands in for a phone that refuses the first time.
  await page.addInitScript(() => {
    const shared: string[] = [];
    let tapCount = 0;
    Object.assign(window, { shared });
    Object.defineProperty(navigator, 'canShare', { value: () => true });
    Object.defineProperty(navigator, 'share', { value: async ({ files }: { files: File[] }) => {
      if (++tapCount === 1) throw new DOMException('Too late after the tap', 'NotAllowedError');
      shared.push(files[0]!.name);
    } });
  });
  await page.goto('/link/');
  await page.fill('[name=name]', 'Amit');
  const shareButton = page.locator('[data-pdf=share]');
  await shareButton.click();
  await expect(shareButton).toHaveText('PDF तैयार है, भेजिए');
  await shareButton.click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { shared: string[] }).shared)).toHaveLength(1);
});

test('the button says so when the PDF cannot be made', async ({ page }) => {
  await page.goto('/link/');
  await page.route('**/pdf/*.pdf', (route) => route.fulfill({ status: 200, contentType: 'application/pdf', body: 'broken' }));
  await page.fill('[name=name]', 'Amit');
  await page.click('[data-pdf=download]');
  await expect(page.locator('[data-pdf=download]')).toHaveText('PDF नहीं बना, फिर दबाइए');
});

test('the patrika for the post carries the guest’s name and link', async ({ page }) => {
  await page.goto('/groom/patrika/?to=mama.Ramesh.f');
  await expect(page.locator('.panel--front .ganesha')).toBeVisible();
  await expect(page.locator('.panel--front .guest-place')).toContainText('आदरणीय Ramesh मामाजी');
  await expect(page.locator('.ruled'), 'the name replaces the empty lines').toBeHidden();
  await expect(page.locator('.banners li'), 'one card for each date').toHaveCount(7);
  await expect(page.locator('.scan a')).toHaveAttribute('href', /\/groom\/\?to=mama\.Ramesh\.f$/);
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('[data-pdf=download]')]);
  expect(download.suggestedFilename()).toContain('patrika-groom-hi');
  const { pageCount, links } = await readPdf(download, 3);
  expect(pageCount, 'four A4 pages').toBe(4);
  expect(links[0]).toMatch(/\?to=mama\.Ramesh\.f$/);

  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.tools'), 'the buttons are not printed').toBeHidden();
});
