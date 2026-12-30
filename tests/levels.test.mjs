import test from 'node:test';
import assert from 'node:assert/strict';
import { xpForLevel, levelOf, levelProgress } from '../js/shared/levels.js';
test('level boundaries and progress share the same XP thresholds', () => {
  for (const level of [2, 5, 10]) {
    const xp = xpForLevel(level);
    assert.equal(levelOf(xp - 1), level - 1);
    assert.equal(levelOf(xp), level);
    assert.equal(levelOf(xp + 1), level);
    assert.deepEqual(levelProgress(xp), { level, into: 0, need: xpForLevel(level + 1) - xp });
  }
  assert.equal(levelOf(0), 1);
});
