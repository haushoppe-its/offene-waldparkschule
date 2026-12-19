import { test } from 'node:test';
import assert from 'node:assert/strict';
import { geaenderteZeichen, heikleAenderungen, maintainerListe, nurText, pruefeAenderungen, stufe } from './stufen.mjs';

const seite = `---
const fragen = [['Wie lange dauert ein Schultag?', 'Der Unterricht beginnt um 7.50 Uhr.']];
---
<section class="section" id="alltag">
  <h2>Im Alltag.</h2>
  <p class="text">Ist Ihr Kind krank, schreiben Sie uns.</p>
  <a class="link-arrow" href="mailto:krank@waldparkschule.de">Krankmeldung schreiben</a>
</section>
`;
const beitrag = '---\ntitel: Sportfest\n---\nAm Freitag ist Sportfest. Fragen an sport@waldparkschule.de oder 06221 893770.\n';

test('Stufe aus Maintainer-Liste und Rolle', () => {
  const maintainer = maintainerListe('# Maintainer\nJohannesHoppe\n');
  assert.equal(stufe({ login: 'johanneshoppe', rolle: 'OWNER', maintainer }), 'maintainer');
  assert.equal(stufe({ login: 'lehrerin', rolle: 'COLLABORATOR', maintainer }), 'schulteam');
  assert.equal(stufe({ login: 'mama', rolle: 'CONTRIBUTOR', maintainer }), 'alle');
  assert.equal(stufe({ login: 'neu', rolle: 'FIRST_TIME_CONTRIBUTOR', maintainer }), 'alle');
});

test('Geänderte Zeichen: ein Tippfehler zählt wenig, ein neuer Absatz viel', () => {
  assert.equal(geaenderteZeichen('Der Untericht beginnt.', 'Der Unterricht beginnt.'), 1);
  assert.equal(geaenderteZeichen('a\nb\nc', 'a\nb\nc'), 0);
  assert.ok(geaenderteZeichen('a', `a\n${'x'.repeat(400)}`) >= 400);
});

test('Nur Text: Tippfehler ja, Links, Klassen und Code nein', () => {
  assert.deepEqual(nurText(seite, seite.replace('krank, schreiben', 'krank, dann schreiben')), { ok: true, zeichen: 5, grund: '' });
  assert.equal(nurText(seite, seite.replace('7.50 Uhr', '7.45 Uhr')).ok, true);
  assert.equal(nurText(seite, seite.replace('krank@waldparkschule.de', 'krank@example.org')).ok, false);
  assert.equal(nurText(seite, seite.replace('class="text"', 'class="hinweis"')).ok, false);
  assert.equal(nurText(seite, seite.replace('</p>', '</p><script src="/x.js"></script>')).ok, false);
  assert.equal(nurText(seite, seite.replace('Im Alltag.', 'Im Alltag <b>jetzt</b>.')).ok, false);
  assert.equal(nurText(seite, seite.replace('id="alltag"', 'id="anders"')).ok, false);
  assert.equal(nurText(seite, seite.replace("const fragen", "const antworten")).ok, false);
});

test('Heikle Angaben: entfernte und neue Kontaktdaten und Links', () => {
  const h = heikleAenderungen(beitrag, beitrag.replace('sport@waldparkschule.de', 'sport@example.org'));
  assert.deepEqual(h.map((x) => `${x.art} ${x.wie}`).sort(), ['E-Mail entfernt', 'E-Mail neu']);
  assert.equal(heikleAenderungen('IBAN DE16 6725 0020 0002 0086 88', 'IBAN DE16 6725 0020 0002 0086 89').length, 2);
  assert.equal(heikleAenderungen('Telefon 06221 893770', 'Telefon 06221 893771').length, 2);
  assert.deepEqual(heikleAenderungen(beitrag, beitrag), []);
});

test('Für alle Stufen: keine Links im Dateisystem, keine versteckten Zeichen', () => {
  for (const s of ['alle', 'schulteam', 'maintainer']) {
    assert.equal(pruefeAenderungen(s, [{ pfad: 'src/content/beitraege/a.md', status: 'A', modus: '120000', alt: null, neu: null }]).length, 1);
    assert.equal(pruefeAenderungen(s, [{ pfad: 'src/content/beitraege/a.md', status: 'A', modus: '100644', alt: null, neu: 'Text‮verdreht' }]).length, 1);
  }
  assert.deepEqual(pruefeAenderungen('alle', [{ pfad: 'src/content/beitraege/a.md', status: 'A', modus: '100644', alt: null, neu: 'Ge­trennt' }]), []);
});

test('Alle: neue Beiträge und Termine, kleine Korrekturen', () => {
  assert.deepEqual(pruefeAenderungen('alle', [{ pfad: 'src/content/beitraege/neu.md', status: 'A', modus: '100644', alt: null, neu: beitrag }]), []);
  assert.deepEqual(pruefeAenderungen('alle', [{ pfad: 'src/content/termine/neu.md', status: 'A', modus: '100644', alt: null, neu: beitrag }]), []);
  assert.deepEqual(pruefeAenderungen('alle', [{ pfad: 'src/content/beitraege/a.md', status: 'M', modus: '100644', alt: beitrag, neu: beitrag.replace('Freitag', 'Samstag') }]), []);
  assert.deepEqual(pruefeAenderungen('alle', [{ pfad: 'src/pages/eltern.astro', status: 'M', modus: '100644', alt: seite, neu: seite.replace('krank, schreiben', 'krank, dann schreiben') }]), []);
});

test('Alle: nicht löschen, keine Kontaktdaten, keine großen oder technischen Änderungen', () => {
  const eins = (a) => pruefeAenderungen('alle', [a]).length;
  assert.equal(eins({ pfad: 'src/content/beitraege/a.md', status: 'D', modus: '000000', alt: beitrag, neu: null }), 1);
  assert.equal(eins({ pfad: 'src/content/beitraege/a.md', status: 'M', modus: '100644', alt: beitrag, neu: beitrag.replace('sport@waldparkschule.de', 'sport@example.org') }), 1);
  assert.equal(eins({ pfad: 'src/content/beitraege/a.md', status: 'M', modus: '100644', alt: beitrag, neu: beitrag + 'x'.repeat(400) }), 1);
  assert.equal(eins({ pfad: 'src/content/kollegium/a.md', status: 'M', modus: '100644', alt: beitrag, neu: beitrag.replace('Freitag', 'Samstag') }), 1);
  assert.equal(eins({ pfad: 'src/pages/eltern.astro', status: 'M', modus: '100644', alt: seite, neu: seite.replace('class="text"', 'class="x"') }), 1);
  const spende = '<p class="text">IBAN DE16 6725 0020 0002 0086 88</p>';
  assert.equal(eins({ pfad: 'src/pages/schulleben/index.astro', status: 'M', modus: '100644', alt: spende, neu: spende.replace('88<', '89<') }), 1);
  assert.equal(eins({ pfad: 'public/dokumente/abmeldung.pdf', status: 'M', modus: '100644', alt: null, neu: null }), 1);
  assert.equal(eins({ pfad: 'package.json', status: 'M', modus: '100644', alt: '{}', neu: '{"a":1}' }), 1);
  assert.equal(eins({ pfad: 'src/content/beitraege/a.jpg', status: 'M', modus: '100644', alt: null, neu: null }), 1);
  const viele = Array.from({ length: 9 }, (_, i) => ({ pfad: `src/content/termine/t${i}.md`, status: 'A', modus: '100644', alt: null, neu: beitrag }));
  assert.equal(pruefeAenderungen('alle', viele).length, 1);
});

test('Schulteam: Inhalte, Formulare und Texte der Seiten, kein Code', () => {
  assert.deepEqual(pruefeAenderungen('schulteam', [
    { pfad: 'src/content/kollegium/frau-x.md', status: 'A', modus: '100644', alt: null, neu: beitrag },
    { pfad: 'src/content/beitraege/a.md', status: 'D', modus: '000000', alt: beitrag, neu: null },
    { pfad: 'public/dokumente/abmeldung.pdf', status: 'M', modus: '100644', alt: null, neu: null },
    { pfad: 'src/pages/eltern.astro', status: 'M', modus: '100644', alt: seite, neu: seite.replace('Ist Ihr Kind krank, schreiben Sie uns.', 'x'.repeat(500)) },
  ]), []);
  assert.equal(pruefeAenderungen('schulteam', [{ pfad: 'src/pages/eltern.astro', status: 'M', modus: '100644', alt: seite, neu: seite.replace('krank@waldparkschule.de', 'krank@example.org') }]).length, 1);
  assert.equal(pruefeAenderungen('schulteam', [{ pfad: '.github/workflows/ci.yml', status: 'M', modus: '100644', alt: 'a', neu: 'b' }]).length, 1);
  assert.equal(pruefeAenderungen('schulteam', [{ pfad: 'src/pages/neu-seite.astro', status: 'A', modus: '100644', alt: null, neu: seite }]).length, 1);
});

test('Maintainer: alles', () => {
  assert.deepEqual(pruefeAenderungen('maintainer', [{ pfad: '.github/workflows/ci.yml', status: 'M', modus: '100644', alt: 'a', neu: 'b' }]), []);
});
