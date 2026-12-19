// Gesang des Singvogels auf der Bühne (Buehne mit gesang): spielt den Ton in Schleife und lässt dabei Noten aus dem
// Schnabel steigen. Der gezeichnete Knopf am Vogel schaltet ihn an und aus; die Wahl merkt sich jeder Browser selbst
// (localStorage), ohne gespeicherte Wahl singt der Vogel. Blockiert der Browser Ton ohne vorherige Bedienung, singt
// der Vogel ab der ersten Bedienung der Seite. Ohne JavaScript bleiben Knopf und Ton aus.
(() => {
  const vogel = document.querySelector('[data-gesang]');
  const ton = vogel?.querySelector('audio');
  const knopf = vogel?.querySelector('.gesang-knopf');
  if (!vogel || !ton || !knopf) return;

  const SCHLUESSEL = 'wps-gesang';
  const gewaehlt = () => {
    try { return localStorage.getItem(SCHLUESSEL); } catch { return null; }
  };
  const merke = (wert) => {
    try { localStorage.setItem(SCHLUESSEL, wert); } catch { /* ohne Speicher gilt die Wahl nur für diesen Besuch */ }
  };

  const zeige = (singt) => {
    vogel.classList.toggle('singt', singt);
    knopf.setAttribute('aria-pressed', String(singt));
    knopf.title = singt ? 'Vogelgesang ausschalten' : 'Vogelgesang einschalten';
  };
  const singe = () => ton.play().catch(() => zeige(false));

  ton.volume = 0.6;
  ton.addEventListener('play', () => zeige(true));
  ton.addEventListener('pause', () => zeige(false));
  zeige(false);
  knopf.hidden = false;

  knopf.addEventListener('click', () => {
    if (ton.paused) {
      merke('an');
      singe();
    } else {
      merke('aus');
      ton.pause();
    }
  });

  if (gewaehlt() === 'aus') return;
  singe();
  // Ton ohne Bedienung blockiert: Erst ein Antippen, Klicken oder eine Taste schaltet ihn frei (pointerdown zählt am
  // Telefon nicht). Versucht wird es bei jeder Bedienung, bis der Vogel singt; danach hören die Versuche auf, damit
  // ein Anhalten über die Mediensteuerung des Geräts nicht beim nächsten Klick wieder aufgehoben wird.
  const ereignisse = ['pointerup', 'click', 'keydown'];
  const beiBedienung = (ereignis) => {
    if (ton.paused && gewaehlt() !== 'aus' && !knopf.contains(ereignis.target)) singe();
  };
  const aufhoeren = () => ereignisse.forEach((art) => document.removeEventListener(art, beiBedienung, true));
  ereignisse.forEach((art) => document.addEventListener(art, beiBedienung, true));
  ton.addEventListener('play', aufhoeren, { once: true });
})();
