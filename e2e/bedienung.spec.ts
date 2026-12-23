// Bedienung: Menü am Telefon, Lightbox der Fotowand, Navigation in einer Zeile, Tastatur, Gesang des Singvogels.
import { expect, test } from '@playwright/test';

test('Menü am Telefon öffnet und schließt, auch mit Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/');
  const knopf = page.locator('.menu-knopf');
  const nav = page.locator('#hauptnavigation');
  await expect(knopf).toBeVisible();
  await knopf.click();
  await expect(knopf).toHaveAttribute('aria-expanded', 'true');
  await expect(nav.getByRole('link', { name: 'Schulleben' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(knopf).toHaveAttribute('aria-expanded', 'false');
  await expect(knopf).toBeFocused();
});

test('Navigation steht am Desktop in einer Zeile und markiert den Bereich', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/kollegium/');
  const oben = await page.locator('#hauptnavigation li').evaluateAll((li) => [...new Set(li.map((e) => Math.round(e.getBoundingClientRect().top)))]);
  expect(oben).toHaveLength(1);
  await expect(page.locator('#hauptnavigation a[aria-current]')).toHaveText('Unsere Schule');
});

test('Lightbox: öffnen, blättern, mit Escape schließen, Fokus zurück', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/schule/');
  // Die erste Fotowand mit mindestens zwei Fotos, wie viele es auch sind.
  const wand = page.locator('.fotowand').filter({ has: page.locator('.foto:nth-child(2)') }).first();
  const anzahl = await wand.locator('.foto-link').count();
  const erstes = wand.locator('.foto-link').first();
  await erstes.click();
  const box = page.locator('dialog.lightbox');
  await expect(box).toBeVisible();
  await expect(box.locator('.lightbox-zaehler')).toHaveText(`1 / ${anzahl}`);
  await page.keyboard.press('ArrowRight');
  await expect(box.locator('.lightbox-zaehler')).toHaveText(`2 / ${anzahl}`);
  await expect(box.locator('img')).toHaveJSProperty('complete', true);
  await page.keyboard.press('Escape');
  await expect(box).toBeHidden();
  await expect(erstes).toBeFocused();
});

test('Tastatur: der erste Tab zeigt den Link „Zum Inhalt“', async ({ page }) => {
  await page.goto('/neu/');
  await page.keyboard.press('Tab');
  const link = page.locator('.skip-link');
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport();
});

test('Kopf für Suchmaschinen und Teilen', async ({ page, request }) => {
  await page.goto('/schulleben/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/schulleben\/$/);
  // Jede Seite zeigt beim Teilen ihr eigenes Vorschaubild.
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\/schulleben\.png$/);
  for (const pfad of ['/robots.txt', '/sitemap-index.xml', '/beitraege.xml', '/favicon.ico', '/apple-touch-icon.png', '/og/standard.png', '/og/schulleben.png', '/og/schulleben-smart-school-2024.png']) {
    expect((await request.get(pfad)).status(), pfad).toBe(200);
  }
});

test('Singvogel: Knopf schaltet den Gesang, die Wahl bleibt im Browser', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/neu/');
  const vogel = page.locator('[data-gesang]');
  const knopf = vogel.locator('.gesang-knopf');
  const ton = vogel.locator('audio');
  await expect(knopf).toBeVisible();
  // Ob der Browser ohne Bedienung abspielt, ist seine Sache; der Knopf zeigt immer den echten Zustand.
  if ((await knopf.getAttribute('aria-pressed')) === 'true') await knopf.click();
  await expect(knopf).toHaveAttribute('aria-pressed', 'false');
  await knopf.click();
  await expect(knopf).toHaveAttribute('aria-pressed', 'true');
  await expect(vogel).toHaveClass(/singt/);
  await expect(ton).toHaveJSProperty('paused', false);
  await knopf.click();
  await expect(knopf).toHaveAttribute('aria-pressed', 'false');
  await expect(ton).toHaveJSProperty('paused', true);
  expect(await page.evaluate(() => localStorage.getItem('wps-gesang'))).toBe('aus');
  await page.reload();
  await page.mouse.click(10, 300);
  await expect(knopf).toHaveAttribute('aria-pressed', 'false');
  await expect(ton).toHaveJSProperty('paused', true);
});

test('Singvogel: Zeichnung und Fassung ohne Note unverzerrt und deckungsgleich, auch in hohen Fenstern', async ({ page }) => {
  for (const [breite, hoehe] of [[320, 568], [390, 844], [834, 1194], [980, 2000], [1440, 900], [2560, 1440]]) {
    await page.setViewportSize({ width: breite, height: hoehe });
    await page.goto('/neu/');
    await expect(page.locator('.gesang-ohne-note')).toHaveJSProperty('complete', true);
    const m = await page.evaluate(() => {
      document.querySelector('[data-gesang]')?.classList.add('singt');
      const masse = (sel: string) => {
        const i = document.querySelector(sel) as HTMLImageElement;
        const b = i.getBoundingClientRect();
        return { b, verzerrung: Math.abs((b.width / b.height) / (i.naturalWidth / i.naturalHeight) - 1) };
      };
      const tier = masse('.gesang img.tier');
      const ohne = masse('.gesang-ohne-note');
      const k = document.querySelector('.gesang-knopf')!.getBoundingClientRect();
      return {
        verzerrung: Math.max(tier.verzerrung, ohne.verzerrung),
        versatz: Math.abs(tier.b.x - ohne.b.x) + Math.abs(tier.b.y - ohne.b.y) + Math.abs(tier.b.width - ohne.b.width) + Math.abs(tier.b.height - ohne.b.height),
        knopfAmVogel: k.right <= tier.b.right + 1 && k.bottom <= tier.b.bottom + 1,
      };
    });
    expect(m.verzerrung, `verzerrt bei ${breite}×${hoehe}`).toBeLessThan(0.01);
    expect(m.versatz, `Fassung ohne Note verschoben bei ${breite}×${hoehe}`).toBeLessThan(1);
    expect(m.knopfAmVogel, `Knopf neben dem Vogel bei ${breite}×${hoehe}`).toBe(true);
  }
});
