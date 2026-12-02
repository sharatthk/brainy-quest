import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FREE_AVATARS, AVATARS, THEMES } from '../js/shared/shop.js';
import { GEAR, SLOTS, gearInSlot } from '../js/shared/buddy.js';

// A typical session: 10 questions, 8 right with one 5-in-a-row combo (8 + 2 coins, mathApp / lessonApp),
// the finish bonus (3, rewards.js finishSession) and the chest (coins 60% of the time, 5 to 25: about 9 on average).
// Quests and trophies pay extra, so this is the slow path.
const SESSION = 8 + 2 + 3 + 9;
const DAY = 2 * SESSION; // two sessions a day

const prices = () => [...AVATARS.map(a => a[1]), ...GEAR.map(g => g[2]), ...THEMES.map(t => t[2]).filter(Boolean)];

test('shop prices are round numbers and every item is listed once', () => {
  for (const p of prices()) assert.ok(p > 0 && p % 10 === 0, `price ${p}`);
  const emojis = [...FREE_AVATARS, ...AVATARS.map(a => a[0])];
  assert.equal(new Set(emojis).size, emojis.length, 'buddies are unique');
  assert.equal(new Set(GEAR.map(g => g[0])).size, GEAR.length, 'wearables are unique');
});

test('price ladder: something new soon, nothing out of reach', () => {
  const cheapest = Math.min(...AVATARS.map(a => a[1]));
  assert.ok(cheapest <= 2 * SESSION, `the first buddy (${cheapest}) takes at most 2 sessions`);
  for (const [slot, title] of SLOTS) {
    const first = gearInSlot(slot)[0][2];
    assert.ok(first <= 3 * SESSION, `${title}: the cheapest item (${first}) takes at most 3 sessions`);
  }
  const top = Math.max(...prices());
  assert.ok(top <= 14 * DAY, `the priciest item (${top}) takes at most 2 weeks of play`);
  for (const [slot] of SLOTS) {
    const ps = gearInSlot(slot).map(g => g[2]);
    assert.deepEqual(ps, [...ps].sort((a, b) => a - b), `${slot}: the shop shows items cheapest first`);
  }
  const av = AVATARS.map(a => a[1]);
  assert.deepEqual(av, [...av].sort((a, b) => a - b), 'buddies are listed cheapest first');
});
