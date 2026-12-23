import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vorschaubildFuer } from './vorschaubild.mjs';

test('jede Seite bekommt ein eigenes Vorschaubild nach ihrem Pfad', () => {
  assert.equal(vorschaubildFuer('/'), '/og/start.png');
  assert.equal(vorschaubildFuer('/neu/'), '/og/neu.png');
  assert.equal(vorschaubildFuer('/schulleben/smart-school-2024/'), '/og/schulleben-smart-school-2024.png');
});
