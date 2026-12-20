/** Opens the built site in real browsers. Run "npm run build" first, then "npm run test:e2e". */
import { defineConfig } from '@playwright/test';

const PORT = 4400;

export default defineConfig({
  testDir: 'e2e',
  outputDir: 'e2e/results',
  fullyParallel: true,
  workers: 3,
  reporter: 'list',
  use: { baseURL: `http://localhost:${PORT}`, viewport: { width: 390, height: 800 }, trace: 'retain-on-failure' },
  webServer: { command: `npx astro preview --port ${PORT}`, port: PORT, reuseExistingServer: true },
  projects: [
    // The Chrome already on this computer, and WebKit, the engine of Safari and of every iPhone browser.
    { name: 'chrome', use: { channel: 'chrome' } },
    { name: 'safari', use: { browserName: 'webkit', hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, testIgnore: /film|screens/ },
  ],
});
