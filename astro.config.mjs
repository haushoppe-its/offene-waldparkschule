import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Statische Website der Waldparkschule. Die Adresse ist die Vorschau, bis die Domain der Schule umzieht.
export default defineConfig({
  site: 'https://waldparkschule-live.haushoppe-its.de',
  integrations: [sitemap()],
  // Skripte, Schriften und Bilder immer als eigene Datei, nie als data:-Adresse in jede Seite kopiert.
  vite: { build: { assetsInlineLimit: 0 } },
});
