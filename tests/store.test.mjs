import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeState, patchInPlace } from '../js/shared/mergeState.js';
import { readBackup } from '../js/store.js';

const copy = x => structuredClone(x);
const start = () => ({
  version: 1, currentId: 'a', lists: [], defs: {},
  profiles: [{ id: 'a', coins: 100, xp: 10, theme: 'sunny', owned: ['hat'], streak: { count: 2, best: 5, lastDay: '2026-01-01' },
    stats: { answered: 4 }, math: { skills: { add: { stars: 1, recent: [1, 0, 1] } } }, stickers: { owned: ['x', 'y'] } }],
});

test('progress made in two tabs is all kept', () => {
  const base = start(), ours = copy(base), theirs = copy(base);
  Object.assign(ours.profiles[0], { coins: 105, theme: 'space' });
  ours.profiles[0].stats.answered = 5;
  ours.profiles[0].math.skills.sub = { stars: 1 };
  Object.assign(theirs.profiles[0], { coins: 600 });
  theirs.profiles[0].stats.answered = 14;
  theirs.profiles[0].math.skills.add.stars = 3;
  theirs.profiles[0].stickers.owned.push('z');
  const p = mergeState(base, ours, theirs).profiles[0];
  assert.equal(p.coins, 605);
  assert.equal(p.stats.answered, 15);
  assert.equal(p.theme, 'space');
  assert.deepEqual(p.math.skills, { add: { stars: 3, recent: [1, 0, 1] }, sub: { stars: 1 } });
  assert.deepEqual(p.stickers.owned, ['x', 'y', 'z']);
});

test('spending in one tab is not undone, and best scores are never added up', () => {
  const base = start(), ours = copy(base), theirs = copy(base);
  ours.profiles[0].coins = 40;
  ours.profiles[0].owned.push('cape');
  ours.profiles[0].streak.best = 6;
  theirs.profiles[0].coins = 110;
  theirs.profiles[0].streak.best = 7;
  const p = mergeState(base, ours, theirs).profiles[0];
  assert.deepEqual([p.coins, p.owned, p.streak.best], [50, ['hat', 'cape'], 7]);
});

test('a history of answers stays a history', () => {
  const base = start(), ours = copy(base), theirs = copy(base);
  ours.profiles[0].math.skills.add.recent = [1, 0, 1, 1];
  theirs.profiles[0].math.skills.add.recent = [1, 0, 1, 0];
  assert.deepEqual(mergeState(base, ours, theirs).profiles[0].math.skills.add.recent, [1, 0, 1, 1]);
});

test('players: each tab keeps its own, new ones arrive, removed ones go unless they just played', () => {
  const base = start();
  base.profiles.push({ id: 'b', coins: 1 });
  const ours = copy(base), theirs = copy(base);
  theirs.currentId = 'b';
  theirs.profiles.push({ id: 'c', coins: 0 });
  assert.equal(mergeState(base, ours, theirs).currentId, 'a');
  assert.deepEqual(mergeState(base, ours, theirs).profiles.map(p => p.id), ['a', 'b', 'c']);
  theirs.profiles = theirs.profiles.filter(p => p.id !== 'a');
  const gone = mergeState(base, ours, theirs);
  assert.deepEqual([gone.profiles.map(p => p.id), gone.currentId], [['b', 'c'], 'b']);
  ours.profiles[0].coins = 101;
  assert.equal(mergeState(base, ours, theirs).profiles[0].id, 'a');
});

test('new progress is copied into the objects an open screen already holds', () => {
  const s = start(), p = s.profiles[0], skill = p.math.skills.add, next = start();
  next.profiles[0].coins = 7;
  next.profiles[0].math.skills.add = { stars: 2 };
  patchInPlace(s, next);
  assert.equal(s.profiles[0], p);
  assert.equal(p.coins, 7);
  assert.equal(p.math.skills.add, skill);
  assert.deepEqual(skill, { stars: 2 });
});

test('a backup is checked before anything is replaced', () => {
  const good = readBackup(JSON.stringify({ profiles: [{ id: 'a', name: 'Ada', xp: 40 }] }));
  assert.deepEqual([good.profiles[0].name, good.profiles[0].coins, good.lists], ['Ada', 0, []]);
  assert.throws(() => readBackup('{"profiles":[]}'), /no players/);
  for (const bad of ['', 'hello', 'null', '[]', '{}', '{"profiles":"x"}', '{"profiles":[null]}', '{"profiles":[{}]}']) {
    assert.throws(() => readBackup(bad), /not a Brainy Quest backup/, bad);
  }
});
