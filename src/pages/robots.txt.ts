// robots.txt aus der Adresse der Website (astro.config.mjs). In der Vorschau hält noindex die Seiten aus dem
// Index; robots.txt sperrt sie bewusst nicht, sonst läse eine Suchmaschine das noindex nie.
import type { APIRoute } from 'astro';
import { adresse } from '../lib/schule';

export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${new URL('/sitemap-index.xml', adresse(site)).href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
