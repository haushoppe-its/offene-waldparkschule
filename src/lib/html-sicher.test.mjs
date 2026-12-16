import { test } from 'node:test';
import assert from 'node:assert/strict';
import { linkErlaubt, saeubereHtml } from './html-sicher.mjs';

test('Linkziele: nur Seiten, https, Mail und Telefon', () => {
  for (const z of ['javascript:alert(1)', ' JavaScript:alert(1)', 'java\tscript:x', 'javascript&#58;x', 'javascript&#x3a;x', 'javascript&colon;x', 'data:text/html,x', '//evil.example', 'http://example.org']) {
    assert.equal(linkErlaubt(z), false, z);
  }
  for (const z of ['/neu/', '#termine', './a', 'https://example.org/?a=1&amp;b=2', 'mailto:a@b.de', 'tel:+49621']) {
    assert.equal(linkErlaubt(z), true, z);
  }
});

test('erlaubte Tags bleiben, ohne Attribute; Links behalten nur ein sicheres Ziel', () => {
  assert.equal(saeubereHtml('<p class="x">Hallo <strong>Welt</strong> <a href="/neu/" onclick="x">hier</a></p>'), '<p>Hallo <strong>Welt</strong> <a href="/neu/">hier</a></p>');
  assert.equal(saeubereHtml('<a href="javascript:alert(1)">x</a>'), '<a>x</a>');
});

test('alles andere wird Text', () => {
  assert.equal(saeubereHtml('<script>alert(1)</script>'), '&lt;script&gt;alert(1)&lt;/script&gt;');
  assert.equal(saeubereHtml('<img src="https://evil.example/a.png" onerror="x">'), '&lt;img src=&quot;https://evil.example/a.png&quot; onerror=&quot;x&quot;&gt;');
  assert.equal(saeubereHtml('<iframe src="x"></iframe>'), '&lt;iframe src=&quot;x&quot;&gt;&lt;/iframe&gt;');
  assert.equal(saeubereHtml('a<!-- versteckt -->b'), 'ab');
});
