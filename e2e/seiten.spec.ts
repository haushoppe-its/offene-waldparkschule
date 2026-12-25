// Jede Seite in fünf Breiten: kein waagerechtes Scrollen, kein Fehler in der Konsole, jeder Text mit genug
// Kontrast (WCAG AA, e2e/kontrast-pruefen.js), alle Bilder geladen, das Tier der Bühne über keinem Text. Die lokale Vorschau liefert public/_headers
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

// Die festen Seiten und alle Seiten unter /schulleben/ aus der Sitemap des Builds: Jeder Beitrag hat seine eigene Bühne, und
// erst ein langer Titel oder eine lange Kurzfassung der Redaktion zeigt, ob das Tier Platz behält.
const FEST = ['/', '/schule/', '/neu/', '/schulleben/', '/eltern/', '/kollegium/', '/impressum/', '/datenschutz/', '/404.html'];
const sitemap = readFileSync(new URL('../dist/sitemap-0.xml', import.meta.url), 'utf8');
const beitraege = [...sitemap.matchAll(/<loc>https?:\/\/[^/]+(\/schulleben\/[^<]+\/)<\/loc>/g)].map((m) => m[1]);
const SEITEN = [...FEST, ...beitraege];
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
      // Warten, bis jedes Bild fertig ist (geladen oder gescheitert), sonst rutscht ein kaputtes durch.
      await expect.poll(() => page.evaluate(() => [...document.images].every((i) => !i.getAttribute('src') || i.complete)), { timeout: 15_000 }).toBe(true);

      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), 'waagerechtes Scrollen').toBe(false);
      const unterTier = await page.evaluate(() => {
        const tier = document.querySelector('.hero-tier img')?.getBoundingClientRect();
        if (!tier) return [];
        return [...document.querySelectorAll('.hero-text > *')].filter((e) => {
          const r = e.getBoundingClientRect();
          return r.bottom > tier.top + 10 && r.top < tier.bottom && r.right > tier.left + 10 && r.left < tier.right;
        }).map((e) => e.tagName);
      });
      expect(unterTier, 'Text unter dem Tier der Bühne').toEqual([]);
      // Die Bühne fasst ihren Text: nichts davon unter dem klebenden Kopf oder unterhalb der Bühne.
      const ausserhalb = await page.evaluate(() => {
        const kopf = document.querySelector('.kopf')?.getBoundingClientRect();
        const buehne = document.querySelector('.hero')?.getBoundingClientRect();
        if (!kopf || !buehne) return [];
        return [...document.querySelectorAll('.hero-text > *')].filter((e) => {
          const r = e.getBoundingClientRect();
          return r.top < kopf.bottom - 1 || r.bottom > buehne.bottom + 1;
        }).map((e) => e.tagName);
      });
      expect(ausserhalb, 'Text der Bühne unter dem Kopf oder außerhalb der Bühne').toEqual([]);
      // Das Tier ragt in die nächste Sektion, aber nie in die Fußzeile.
      const inFuss = await page.evaluate(() => {
        const tier = document.querySelector('.hero-tier img')?.getBoundingClientRect();
        const fuss = document.querySelector('.site-footer')?.getBoundingClientRect();
        return !!tier && !!fuss && tier.bottom > fuss.top + 1;
      });
      expect(inFuss, 'Tier der Bühne ragt in die Fußzeile').toBe(false);
      const kaputt = await page.evaluate(() => [...document.images].filter((i) => i.getAttribute('src') && i.complete && i.naturalWidth === 0).map((i) => i.src));
      expect(kaputt, 'Bilder, die nicht laden').toEqual([]);
      const ergebnis = await page.evaluate((code) => (0, eval)(code), kontrast) as { fehler: unknown[] };
      expect(ergebnis.fehler, 'Kontrast').toEqual([]);
      expect(fehler, 'Fehler in der Konsole').toEqual([]);
    });
  }
}
