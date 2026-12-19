import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITE } from './site.mjs';

// Statische Website der Waldparkschule. Die Adresse steht in site.mjs.
export default defineConfig({
  site: SITE,
  integrations: [sitemap({ filter: (seite) => !seite.includes('/admin/') })],
  // Skripte, Schriften und Bilder immer als eigene Datei, nie als data:-Adresse in jede Seite kopiert.
  vite: { build: { assetsInlineLimit: 0 } },
});
