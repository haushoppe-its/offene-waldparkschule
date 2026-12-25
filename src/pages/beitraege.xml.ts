// Feed der Beiträge (RSS 2.0), für Eltern mit Feedreader und für die Presse. Ohne Paket geschrieben.
import type { APIRoute } from 'astro';
import { beitraege, beitragPfad } from '../lib/inhalte';
import { SCHULE, adresse } from '../lib/schule';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ site }) => {
  const basis = adresse(site);
  const eintraege = (await beitraege(20)).map((b) => {
    const url = new URL(beitragPfad(b), basis).href;
    return `    <item>
      <title>${esc(b.data.titel)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
${b.data.zeitraum ? '' : `      <pubDate>${b.data.datum.toUTCString()}</pubDate>\n`}      <description>${esc(b.data.anriss)}</description>
    </item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(`Beiträge der ${SCHULE.name}`)}</title>
    <link>${new URL('/schulleben/', basis).href}</link>
    <atom:link href="${new URL('/beitraege.xml', basis).href}" rel="self" type="application/rss+xml"/>
    <description>${esc(SCHULE.beschreibung)}</description>
    <language>de</language>
${eintraege.join('\n')}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
