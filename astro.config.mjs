import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// SITE_URL und BASE_PATH setzt nur der GitHub-Workflow.
// Auf einem eigenen Server liegt die Seite ohne weitere Einstellung unter "/".
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  compressHTML: true,
  integrations: [react()],
  markdown: { shikiConfig: { theme: 'github-dark-high-contrast' } },
  devToolbar: { enabled: false },
});
