// Der Editor unter /admin mit der Content-Security-Policy aus public/_headers: Er startet auf Deutsch, lädt Skript,
// Sprachdatei und Schriften von der eigenen Seite und fragt keinen anderen Server an außer GitHub. Die Abfrage nach
// einer neueren Version (unpkg.com) sperrt die CSP; das ist die einzige erlaubte Meldung in der Konsole.
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const headers = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8');
const csp = headers.split(/^\/admin\/\*$/m)[1]?.match(/Content-Security-Policy: (.+)/)?.[1];
if (!csp) throw new Error('Content-Security-Policy für /admin/* fehlt in public/_headers');

// Die Redaktion arbeitet mit deutschem Browser; Sveltia folgt dessen Sprache.
test.use({ locale: 'de-DE' });

const GITHUB = ['api.github.com', 'www.githubstatus.com'];
const VERSIONSABFRAGE = 'https://unpkg.com/@sveltia/cms/package.json';

test('Editor startet auf Deutsch und lädt alles von der eigenen Seite', async ({ page, baseURL }) => {
  const eigene = new URL(baseURL ?? '').host;
  const fremd: string[] = [];
  const fehlend: string[] = [];
  const fehler: string[] = [];
  page.on('pageerror', (e) => fehler.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes(VERSIONSABFRAGE)) fehler.push(m.text()); });
  page.on('response', (r) => { if (new URL(r.url()).host === eigene && r.status() >= 400) fehlend.push(`${r.status()} ${r.url()}`); });

  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.host === eigene) {
      const antwort = await route.fetch();
      return route.fulfill({ response: antwort, headers: { ...antwort.headers(), 'content-security-policy': csp } });
    }
    if (url.protocol === 'blob:' || url.protocol === 'data:') return route.continue();
    if (!GITHUB.includes(url.host)) fremd.push(url.href);
    // Den Test nicht vom Netz abhängig machen: GitHub antwortet hier mit einem leeren Stand.
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
  });

  await page.goto('/admin/');
  await expect(page.getByRole('button', { name: 'Mit Zugriffstoken anmelden' })).toBeVisible({ timeout: 20_000 });
  // Sveltia setzt Namen in unsichtbare Richtungszeichen (U+2068, U+2069).
  await expect(page.getByRole('button', { name: /^Mit \W?GitHub\W? anmelden$/ })).toBeVisible();
  await page.waitForLoadState('networkidle');

  // Die Schriften der Oberfläche, auch die Icons, sind geladen und kommen von hier.
  const schriften = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, ''));
  });
  expect(schriften).toEqual(expect.arrayContaining(['Source Sans 3', 'Material Symbols Outlined']));

  expect(fremd, 'Anfragen an fremde Server').toEqual([]);
  expect(fehlend, 'fehlende Dateien').toEqual([]);
  expect(fehler, 'Fehler in der Konsole').toEqual([]);
});

test('Editor ist für Suchmaschinen gesperrt', async ({ request }) => {
  const html = await (await request.get('/admin/')).text();
  expect(html).toContain('<meta name="robots" content="noindex">');
  expect(headers).toMatch(/^\/admin\/\*\n(?:  .+\n)*  X-Robots-Tag: noindex/m);
});
