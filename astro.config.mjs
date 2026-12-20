import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://wedding.vaibhavdubay.com',
  trailingSlash: 'always',
  // Prepared in advance, or the first PDF made in "npm run dev" would be interrupted by a reload.
  vite: {
    optimizeDeps: { include: ['pdf-lib', 'qrcode'] },
    // The browser tests write thousands of files here, none of them part of the site.
    server: { watch: { ignored: ['**/e2e/**', '**/dist/**'] } },
  },
  devToolbar: { enabled: false },
});
