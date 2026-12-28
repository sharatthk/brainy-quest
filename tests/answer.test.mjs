import test from 'node:test';
import assert from 'node:assert/strict';
import { createProfile, save } from '../js/store.js';
import { dayKey } from '../js/shared/util.js';
import { emptyRec, record } from '../js/shared/mastery.js';
import { recordAnswer } from '../js/shared/rewards.js';

for (const combo of [0, 1, 5]) {
  test(`answer at combo ${combo} persists progress and rewards in one synchronous write`, t => {
    let raw = null, writes = 0;
    const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
      getItem: () => raw,
      setItem(key, value) { writes++; raw = value; },
    } });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, 'localStorage', original);
      else delete globalThis.localStorage;
    });

    const p = createProfile('Test', '🦊');
    p.quests = { day: dayKey(), list: [
      { id: 'combo', goal: 5, progress: 0 },
      { id: 'sessions', goal: 2, progress: 0 },
    ] };
    save();
    writes = 0;
    const ok = combo > 0;
    p.math.skills.add = emptyRec();
    record(p.math.skills.add, ok);
    recordAnswer(ok, combo, ok ? { coins: 1, xp: 2 } : undefined);

    assert.equal(writes, 1);
    const saved = JSON.parse(raw).profiles.find(player => player.id === p.id);
    assert.equal(saved.math.skills.add.attempts, 1);
    assert.equal(saved.stats.answered, 1);
    assert.equal(saved.stats.correct, Number(ok));
    assert.equal(saved.xp, ok ? 2 : 0);
    assert.equal(saved.coins, combo === 5 ? 21 : Number(ok));
    assert.equal(saved.quests.list[0].progress, combo);
  });
}
