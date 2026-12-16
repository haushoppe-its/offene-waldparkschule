// Jede Seite in fünf Breiten: kein waagerechtes Scrollen, kein Fehler in der Konsole, jeder Text mit genug
// Kontrast (WCAG AA, e2e/kontrast-pruefen.js), alle Bilder geladen. Die lokale Vorschau liefert public/_headers
// nicht aus; die Tests setzen die Content-Security-Policy daraus selbst, damit ein Verstoß als Fehler auffällt.
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const csp = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8').match(/Content-Security-Policy: (.+)/)?.[1]
  ?.replace(/;?\s*upgrade-insecure-requests/, '');
if (!csp) throw new Error('Content-Security-Policy fehlt in public/_headers');

test.beforeEach(async ({ page }) => {
  await page.route('**/*', async (route) => {
    const antwort = await route.fetch();
    await route.fulfill({ response: antwort, headers: { ...antwort.headers(), 'content-security-policy': csp } });
  });
});

const SEITEN = ['/', '/schule/', '/neu/', '/schulleben/', '/eltern/', '/kollegium/', '/impressum/', '/datenschutz/', '/schulleben/tag-der-offenen-tuer/', '/404.html'];
const BREITEN = [320, 390, 834, 1440, 2560];
const kontrast = readFileSync(new URL('./kontrast-pruefen.js', import.meta.url), 'utf8');

for (const breite of BREITEN) {
  for (const pfad of SEITEN) {
    test(`${pfad} bei ${breite} px`, async ({ page }) => {
      const fehler: string[] = [];
      page.on('pageerror', (e) => fehler.push(String(e)));
      page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
      await page.setViewportSize({ width: breite, height: 900 });
      await page.goto(pfad, { waitUntil: 'networkidle' });

      // Lazy geladene Bilder holen: einmal durch die Seite scrollen.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); }
        window.scrollTo(0, 0);
      });
      await page.waitForLoadState('networkidle');

      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), 'waagerechtes Scrollen').toBe(false);
      const kaputt = await page.evaluate(() => [...document.images].filter((i) => i.getAttribute('src') && i.complete && i.naturalWidth === 0).map((i) => i.src));
      expect(kaputt, 'Bilder, die nicht laden').toEqual([]);
      const ergebnis = await page.evaluate((code) => (0, eval)(code), kontrast) as { fehler: unknown[] };
      expect(ergebnis.fehler, 'Kontrast').toEqual([]);
      expect(fehler, 'Fehler in der Konsole').toEqual([]);
    });
  }
}
