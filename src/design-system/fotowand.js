// Lightbox der Fotowand (components.css, .fotowand und .lightbox). Ein Klick auf ein Foto zeigt es groß
// über der Seite; Pfeiltasten, die Knöpfe links und rechts oder ein Wischen blättern durch die Fotos
// derselben Wand, Escape, das X oder ein Klick neben das Foto schließen. Der Fokus kehrt danach zum
// Foto zurück. Ohne JavaScript öffnet der Link das Foto selbst.
// Einbinden auf jeder Seite mit Fotowand: <script src=".../fotowand.js" defer></script>
(() => {
  const waende = [...document.querySelectorAll('.fotowand')];
  if (!waende.length || !window.HTMLDialogElement) return;

  const pfeil = (d) => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const box = document.createElement('dialog');
  box.className = 'lightbox';
  box.setAttribute('aria-label', 'Foto');
  box.innerHTML = `
    <figure class="lightbox-bild"><img alt=""><figcaption></figcaption></figure>
    <p class="lightbox-zaehler" aria-live="polite"></p>
    <button class="lightbox-knopf lightbox-zu" type="button" aria-label="Schließen">${pfeil('M6 6l12 12M18 6L6 18')}</button>
    <button class="lightbox-knopf lightbox-zurueck" type="button" aria-label="Vorheriges Foto">${pfeil('M15 5l-7 7 7 7')}</button>
    <button class="lightbox-knopf lightbox-weiter" type="button" aria-label="Nächstes Foto">${pfeil('M9 5l7 7-7 7')}</button>`;
  document.body.append(box);

  const bild = box.querySelector('img');
  bild.draggable = false; // sonst zieht der Browser das Bild, statt zu wischen
  const satz = box.querySelector('figcaption');
  const zaehler = box.querySelector('.lightbox-zaehler');
  let fotos = [];
  let stelle = 0;
  let ausloeser = null;
  let gewischt = false; // ein Wischen ist kein Klick auf den Grund

  const zeige = (neu) => {
    stelle = (neu + fotos.length) % fotos.length;
    const link = fotos[stelle];
    const vorschau = link.querySelector('img');
    bild.src = link.href;
    bild.alt = vorschau.alt;
    satz.textContent = link.closest('.foto').querySelector('figcaption')?.textContent ?? '';
    zaehler.textContent = fotos.length > 1 ? `${stelle + 1} / ${fotos.length}` : '';
  };

  waende.forEach((wand) => {
    const links = [...wand.querySelectorAll('.foto-link')];
    links.forEach((link, i) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        fotos = links;
        ausloeser = link;
        box.classList.toggle('einzeln', links.length < 2);
        zeige(i);
        box.showModal();
      });
    });
  });

  box.querySelector('.lightbox-zu').addEventListener('click', () => box.close());
  box.querySelector('.lightbox-zurueck').addEventListener('click', () => zeige(stelle - 1));
  box.querySelector('.lightbox-weiter').addEventListener('click', () => zeige(stelle + 1));

  // Ein Klick neben Foto und Knöpfe (auf den dunklen Grund) schließt.
  box.addEventListener('click', (e) => {
    if (gewischt) {
      gewischt = false;
      return;
    }
    if (e.target === box || e.target.classList.contains('lightbox-bild')) box.close();
  });

  box.addEventListener('keydown', (e) => {
    if (fotos.length < 2) return;
    if (e.key === 'ArrowLeft') zeige(stelle - 1);
    if (e.key === 'ArrowRight') zeige(stelle + 1);
  });

  // Wischen am Telefon: waagerecht um mindestens 50 px.
  let startX = null;
  box.addEventListener('pointerdown', (e) => { startX = e.clientX; });
  box.addEventListener('pointerup', (e) => {
    if (startX === null || fotos.length < 2) return;
    const weg = e.clientX - startX;
    startX = null;
    if (Math.abs(weg) < 50) return;
    gewischt = true;
    zeige(stelle + (weg < 0 ? 1 : -1));
  });

  box.addEventListener('close', () => {
    bild.removeAttribute('src');
    ausloeser?.focus();
  });
})();
