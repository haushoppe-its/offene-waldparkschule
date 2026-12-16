// Prüft auf einer geöffneten Seite jeden sichtbaren Text gegen seinen tatsächlichen Hintergrund
// nach WCAG AA: 4,5:1 für Fließtext, 3:1 für große Schrift (ab 24 px, fett ab 18,66 px).
// Läuft im Browser, ohne Abhängigkeiten: in die Konsole einfügen oder per Playwright auswerten.
// Ergebnis: { geprueft, fehler: [{ text, farbe, grund, kontrast, mindest }] }.
// Texte auf einem Hintergrundbild (Band) prüft die Seite nicht; deren Werte stehen in tokens.css.
(() => {
  const rgba = (s) => {
    const m = s.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const [r, g, b, a = '1'] = m[1].split(/[\s,/]+/).filter(Boolean);
    return [Number(r), Number(g), Number(b), Number(a)];
  };
  const lin = (c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const mix = (oben, unten) => {
    const a = oben[3];
    return [0, 1, 2].map((i) => oben[i] * a + unten[i] * (1 - a)).concat(1);
  };

  // Hintergrund eines Elements: Schichten von außen nach innen übereinander legen.
  const grund = (el) => {
    const schichten = [];
    for (let e = el; e; e = e.parentElement) {
      const st = getComputedStyle(e);
      if (st.backgroundImage !== 'none' && !st.backgroundImage.startsWith('linear-gradient')) return 'bild';
      const c = rgba(st.backgroundColor);
      if (c && c[3] > 0) schichten.push(c);
      if (c && c[3] === 1) break;
    }
    return schichten.reverse().reduce((u, o) => mix(o, u), [255, 255, 255, 1]);
  };

  const fehler = [];
  let geprueft = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const gesehen = new Set();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!el || gesehen.has(el) || !n.textContent.trim()) continue;
    gesehen.add(el);
    const st = getComputedStyle(el);
    const box = el.getBoundingClientRect();
    if (st.visibility === 'hidden' || st.display === 'none' || !box.width || !box.height) continue;
    if (el.closest('.visually-hidden, .skip-link, svg')) continue;
    const g = grund(el);
    if (g === 'bild') continue;
    const farbe = mix(rgba(st.color), g);
    const a = lum(farbe);
    const b = lum(g);
    const kontrast = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const px = parseFloat(st.fontSize);
    const gross = px >= 24 || (px >= 18.66 && Number(st.fontWeight) >= 700);
    const mindest = gross ? 3 : 4.5;
    geprueft++;
    if (kontrast < mindest) {
      fehler.push({
        text: n.textContent.trim().slice(0, 40),
        farbe: st.color,
        grund: `rgb(${g.slice(0, 3).map(Math.round).join(', ')})`,
        kontrast: Math.round(kontrast * 100) / 100,
        mindest,
      });
    }
  }
  return { geprueft, fehler };
})();
