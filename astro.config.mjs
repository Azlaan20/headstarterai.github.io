// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// SITE_URL and BASE_PATH let the same source build the preview and production sites.
// Production: https://azlaan20.github.io + /headstarterai.github.io
const site = process.env.SITE_URL || 'https://azlaan20.github.io';
const base = process.env.BASE_PATH || '/headstarterai.github.io';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  vite: { build: { assetsInlineLimit: 2048 } },
});
