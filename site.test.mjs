import { test } from 'node:test';
import assert from 'node:assert/strict';
import { istVorschau } from './site.mjs';

test('nur waldparkschule.de und Subdomains sind keine Vorschau', () => {
  assert.equal(istVorschau('https://waldparkschule.de'), false);
  assert.equal(istVorschau('https://www.waldparkschule.de'), false);
  assert.equal(istVorschau('https://waldparkschule-live.haushoppe-its.de'), true);
  assert.equal(istVorschau('https://offene-waldparkschule.de'), true);
  assert.equal(istVorschau('https://meine-waldparkschule.de'), true);
});
