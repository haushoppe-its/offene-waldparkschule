// Kopf der Website: Schatten unter dem klebenden Kopf und am Telefon das Menü. Einbinden am Ende des Kopfs, nach der
// Navigation:  <nav class="site-nav" id="hauptnavigation"> … </nav> <script src=".../kopf.js"></script>
// Der Knopf „Menü“ öffnet und schließt die eine Navigation; Escape schließt sie.
// Ohne JavaScript ist der Knopf verborgen und die Navigation immer offen.
(() => {
  document.documentElement.classList.add('js');

  // Schatten unter dem klebenden Kopf, sobald die Seite gescrollt ist.
  const kopf = document.querySelector('.kopf');
  if (kopf) {
    const pruefe = () => kopf.classList.toggle('gescrollt', window.scrollY > 0);
    pruefe();
    window.addEventListener('scroll', pruefe, { passive: true });
  }

  const knopf = document.querySelector('.menu-knopf');
  const nav = knopf && document.getElementById(knopf.getAttribute('aria-controls'));
  if (!knopf || !nav) return;

  const beschriftung = knopf.querySelector('.menu-text');
  const setze = (offen) => {
    knopf.setAttribute('aria-expanded', String(offen));
    if (beschriftung) beschriftung.textContent = offen ? 'Schließen' : 'Menü';
    nav.classList.toggle('offen', offen);
  };

  knopf.addEventListener('click', () => setze(knopf.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && knopf.getAttribute('aria-expanded') === 'true') {
      setze(false);
      knopf.focus();
    }
  });
})();
