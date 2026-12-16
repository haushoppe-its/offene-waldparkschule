// Legt die Kontrastprüfung selbst fest: Sie erkennt zu schwachen Text auf einem Marker (Fläche aus ::before)
// und versteht Farben jenseits von rgb(), etwa color-mix und oklch.
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const kontrast = readFileSync(new URL('./kontrast-pruefen.js', import.meta.url), 'utf8');
const pruefe = (page: import('@playwright/test').Page, html: string) =>
  page.setContent(`<!doctype html><html><body style="background:#fff;margin:0">${html}</body></html>`)
    .then(() => page.evaluate((code) => (0, eval)(code), kontrast)) as Promise<{ geprueft: number; fehler: { text: string }[] }>;

test('Text mit genug Kontrast besteht', async ({ page }) => {
  const r = await pruefe(page, '<p style="color:#1a1a1a;font-size:16px">Gut lesbar</p>');
  expect(r.geprueft).toBe(1);
  expect(r.fehler).toEqual([]);
});

test('schwacher Text auf einer Fläche aus ::before fällt auf', async ({ page }) => {
  const r = await pruefe(page, '<style>.m{position:relative;color:#fff}.m::before{content:"";position:absolute;inset:0;z-index:-1;background:#fad20a}</style><p style="font-size:16px;color:#1a1a1a">Wort <mark class="m" style="background:none">hell</mark></p>');
  expect(r.fehler.map((f) => f.text)).toContain('hell');
});

test('color-mix und oklch werden verstanden', async ({ page }) => {
  const r = await pruefe(page, '<p style="font-size:16px;color:color-mix(in srgb, #fff 90%, #000)">fast weiß</p><p style="font-size:16px;color:oklch(0.2 0 0)">dunkel</p>');
  expect(r.fehler.map((f) => f.text)).toEqual(['fast weiß']);
});
