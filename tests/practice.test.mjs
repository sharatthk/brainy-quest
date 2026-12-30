import test from 'node:test';
import assert from 'node:assert/strict';
import { needsPractice } from '../js/shared/mastery.js';
test('practice requires five attempts and less than seventy percent recently', () => {
  const rec = (attempts, correct) => ({ attempts, recent: Array.from({ length: 10 }, (_, i) => i < correct ? 1 : 0) });
  assert.equal(needsPractice(rec(4, 0)), false);
  assert.equal(needsPractice(rec(5, 6)), true);
  assert.equal(needsPractice(rec(5, 7)), false);
  assert.equal(needsPractice({ attempts: 5, recent: [] }), false);
  assert.equal(needsPractice(null), false);
});
