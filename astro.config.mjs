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
  // Old research slug kept working after the SIPGA correction (cardiac MRI was wrong; the work was brain-age estimation).
  redirects: { '/research/astar-cardiac-mri': `${base}/research/astar-brain-age-mri/` },
  build: { format: 'directory', inlineStylesheets: 'auto' },
  // Content-Security-Policy as a <meta> tag (GitHub Pages cannot send headers).
  // Astro hashes every bundled and inline script and style it emits.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self' https://api.emailjs.com",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
      // Inline style attributes carry data-driven widths (bar charts, timelines).
      styleDirective: { resources: ["'self'", { resource: "'unsafe-inline'", kind: 'attribute' }] },
    },
  },
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  vite: { build: { assetsInlineLimit: 2048 } },
});
