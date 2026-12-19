// robots.txt aus der Adresse der Website (astro.config.mjs): alles erlaubt außer dem Editor.
import type { APIRoute } from 'astro';
import { adresse } from '../lib/schule';

export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${new URL('/sitemap-index.xml', adresse(site)).href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
