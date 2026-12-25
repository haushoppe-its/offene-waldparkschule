// Holt die neuesten Beiträge und Reels der Schule über die Instagram-API (Instagram-Login) und legt sie für den
// Build ab: public/instagram/daten.json und je ein Vorschaubild public/instagram/<shortcode>.jpg. Die Website nimmt
// beim Aufruf keinen Kontakt zu Instagram auf; sie zeigt nur, was hier abgelegt wurde.
//
// Token: INSTAGRAM_TOKEN (Secret der CI). Fehlt er oder antwortet die API nicht, übernimmt das Skript den zuletzt
// veröffentlichten Stand von der Website selbst (SEITE). Gibt es auch den nicht, zeigt die Website keinen Feed.
// Endet immer mit Code 0: Instagram darf den Build nie aufhalten.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bereinige } from './foto-bereinigen.mjs';
import { bildformat } from './pruefung/regeln.mjs';
import { SITE } from '../site.mjs';

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// ZIEL und INSTAGRAM_API lassen sich setzen, damit der Test den ganzen Weg gegen einen eigenen Server geht.
const ZIEL = process.env.ZIEL ?? path.join(WURZEL, 'public/instagram');
const API = process.env.INSTAGRAM_API ?? 'https://graph.instagram.com/v24.0';
const SEITE = process.env.SEITE ?? SITE;
const ANZAHL = 3; // drei Fotos füllen die Fotowand neben den Highlights

/** Breite und Höhe aus dem Kopf eines JPEG oder PNG, damit sich beim Laden nichts verschiebt. */
export function bildmasse(bytes) {
  const format = bildformat(bytes);
  if (format === 'png') return { breite: bytes.readUInt32BE(16), hoehe: bytes.readUInt32BE(20) };
  if (format !== 'jpeg') return null;
  let i = 2;
  while (i + 9 < bytes.length && bytes[i] === 0xff) {
    const marke = bytes[i + 1];
    if (marke >= 0xc0 && marke <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marke)) {
      return { hoehe: bytes.readUInt16BE(i + 5), breite: bytes.readUInt16BE(i + 7) };
    }
    i += 2 + bytes.readUInt16BE(i + 2);
  }
  return null;
}

/** Zeichen, die die Seitenprüfung im Text der Website nicht zulässt (Geviertstrich, Mittelpunkt), in erlaubte. */
export const glaette = (text = '') => text.replace(/\s*\u2014\s*/g, ', ').replace(/\s*\u00b7\s*/g, ' | ');

/** Erste nicht-leere Zeile des Bildtexts, ohne Hashtags, gekürzt für die Bildunterschrift. */
export function unterschrift(text = '') {
  const zeile = glaette(text).split('\n').map((z) => z.replace(/#\S+/g, '').trim()).find(Boolean) ?? '';
  return zeile.length > 60 ? `${zeile.slice(0, 57).trimEnd()} …` : zeile;
}

function schreibe(beitraege) {
  fs.writeFileSync(path.join(ZIEL, 'daten.json'), JSON.stringify(beitraege, null, 2) + '\n');
}

async function holeBild(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Bild ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

/** Speichert ein Vorschaubild ohne Kameradaten, wenn es ein echtes JPEG ist; gibt seine Maße zurück. */
function speichere(shortcode, bytes) {
  const masse = bildformat(bytes) === 'jpeg' && bildmasse(bytes);
  if (!masse) throw new Error('kein lesbares JPEG');
  fs.writeFileSync(path.join(ZIEL, `${shortcode}.jpg`), bereinige(bytes));
  return masse;
}

async function vonInstagram(token) {
  const felder = 'id,media_type,is_shared_to_feed,shortcode,permalink,timestamp,caption,media_url,thumbnail_url,alt_text';
  const res = await fetch(`${API}/me/media?fields=${felder}&limit=12&access_token=${encodeURIComponent(token)}`);
  // Meldung ohne URL: die enthält das Token.
  if (!res.ok) throw new Error(`Instagram-API ${res.status}`);
  const beitraege = [];
  for (const m of (await res.json()).data ?? []) {
    if (beitraege.length === ANZAHL) break;
    // Testreels zeigt Instagram nur Nicht-Followern, nicht im Profil (is_shared_to_feed: false); sie gehören nicht
    // auf die Website. Fehlt das Feld (Bilder, Karussells), ist der Beitrag ganz normal im Profil.
    if (m.is_shared_to_feed === false) continue;
    const bild = m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url;
    if (!bild || !/^[A-Za-z0-9_-]+$/.test(m.shortcode ?? '')) continue;
    try {
      const masse = speichere(m.shortcode, await holeBild(bild));
      const satz = unterschrift(m.caption) || 'Auf Instagram';
      beitraege.push({ shortcode: m.shortcode, url: m.permalink, datum: m.timestamp, satz, alt: glaette(m.alt_text?.trim()) || `Beitrag auf Instagram: ${satz}`, ...masse });
    } catch (e) {
      console.warn(`instagram-holen: ${m.shortcode} übersprungen (${e.message})`);
    }
  }
  return beitraege;
}

async function vonDerSeite() {
  const res = await fetch(`${SEITE}/instagram/daten.json`);
  if (!res.ok) throw new Error(`veröffentlichter Stand ${res.status}`);
  const beitraege = [];
  for (const b of await res.json()) {
    if (!/^[A-Za-z0-9_-]+$/.test(b.shortcode ?? '')) continue;
    try {
      if (speichere(b.shortcode, await holeBild(`${SEITE}/instagram/${b.shortcode}.jpg`))) beitraege.push(b);
    } catch (fehler) {
      console.log(`Instagram: Bild ${b.shortcode} nicht geladen (${fehler.message}), Beitrag ausgelassen.`);
    }
  }
  return beitraege;
}

async function main() {
  fs.rmSync(ZIEL, { recursive: true, force: true });
  fs.mkdirSync(ZIEL, { recursive: true });
  const token = process.env.INSTAGRAM_TOKEN?.trim();
  if (token) {
    try {
      const beitraege = await vonInstagram(token);
      if (beitraege.length) {
        schreibe(beitraege);
        return console.log(`instagram-holen: ${beitraege.length} Beiträge von Instagram.`);
      }
    } catch (e) {
      console.warn(`instagram-holen: ${e.message}`);
    }
  }
  try {
    const beitraege = await vonDerSeite();
    schreibe(beitraege);
    console.log(`instagram-holen: ${beitraege.length} Beiträge vom veröffentlichten Stand.`);
  } catch (e) {
    schreibe([]);
    console.warn(`instagram-holen: kein Feed (${e.message}).`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
