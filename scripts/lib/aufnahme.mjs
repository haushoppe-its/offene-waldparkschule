// Rendert die Vorlagen aus vorlagen/ mit Chromium zu PNG-Bildern.
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

/** Adresse einer Vorlage mit ihren Angaben als Parameter. */
export const vorlage = (name, parameter = {}) => `${pathToFileURL(`vorlagen/${name}.html`).href}?${new URLSearchParams(parameter)}`;

export async function starte() {
  try {
    return await chromium.launch();
  } catch (fehler) {
    throw new Error('Chromium startet nicht. Einmal laden: npm run playwright -- install chromium', { cause: fehler });
  }
}

/** Nimmt eine Vorlage auf, sobald Schriften und Bilder da sind und der Text eingepasst ist. */
export async function aufnahme(browser, url, breite, hoehe, pfad) {
  const seite = await browser.newPage({ viewport: { width: breite, height: hoehe } });
  await seite.goto(url);
  await seite.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.decode()));
    window.einpassen?.();
  });
  const png = await seite.screenshot({ path: pfad, type: 'png' });
  await seite.close();
  return png;
}
