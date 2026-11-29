import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../js/shared/util.js';
import { handOf, handsOf, FINGER_LEVELS, genFlash, genRead, genFriend, starsFor, flashSteps, FIVE_FRIENDS, TEN_FRIENDS, friendMove } from '../js/math/fingerLogic.js';

const handValue = h => (h.thumb ? 5 : 0) + h.fingers;

test('hands show every number from 0 to 99 (left tens, right ones; thumb 5, fingers 1)', () => {
  assert.deepEqual(handOf(0), { thumb: false, fingers: 0 });
  assert.deepEqual(handOf(5), { thumb: true, fingers: 0 });
  assert.deepEqual(handOf(8), { thumb: true, fingers: 3 });
  for (let n = 0; n <= 99; n++) {
    const { tens, ones } = handsOf(n);
    assert.equal(handValue(tens) * 10 + handValue(ones), n);
    assert.ok(tens.fingers <= 4 && ones.fingers <= 4);
  }
});

test('every friends combination is listed and adds up', () => {
  assert.deepEqual(FIVE_FRIENDS.map(f => f.n + f.friend), [5, 5, 5, 5]);
  assert.equal(TEN_FRIENDS.length, 9);
  assert.ok(TEN_FRIENDS.every(f => f.n + f.friend === 10));
  assert.equal(friendMove(4, '+', 5), '+5 −1');
  assert.equal(friendMove(7, '−', 10), '−10 +3');
});

test('Flash Sums: right count, sizes in range, running totals in range and correct', () => {
  const rng = seeded(4);
  for (const lv of FINGER_LEVELS.filter(l => l.kind === 'flash')) {
    for (let i = 0; i < 300; i++) {
      const f = genFlash(lv, rng);
      assert.equal(f.nums.length, lv.count, lv.id);
      assert.ok(f.nums[0] > 0, `${lv.id}: the first number is added`);
      for (const v of f.nums) {
        assert.ok(Math.abs(v) >= lv.lo && Math.abs(v) <= lv.hi, `${lv.id}: ${v} out of range`);
        if (lv.step) assert.equal(Math.abs(v) % lv.step, 0);
        if (!lv.minus) assert.ok(v > 0, `${lv.id}: no minus allowed`);
      }
      let t = 0;
      f.nums.forEach((v, k) => { t += v; assert.equal(f.running[k], t); assert.ok(t >= 0 && t <= lv.max, `${lv.id}: running total ${t}`); });
      assert.equal(f.total, t);
    }
  }
  const lv3 = FINGER_LEVELS.find(l => l.id === '3');
  assert.ok(Array.from({ length: 200 }, () => genFlash(lv3, rng)).some(f => f.nums.some(v => v < 0)), 'plus-and-minus levels do take away');
});

test('the miss explanation walks the running total', () => {
  assert.deepEqual(flashSteps({ nums: [10, 15, 22], running: [10, 25, 47] }), ['Start with 10.', '+15 makes 25.', '+22 makes 47.']);
  assert.deepEqual(flashSteps({ nums: [9, -4], running: [9, 5] }), ['Start with 9.', '−4 makes 5.']);
});

test('read and friends questions are valid', () => {
  const rng = seeded(9);
  for (const lv of FINGER_LEVELS.filter(l => l.kind === 'read')) {
    let last = -1;
    for (let i = 0; i < 200; i++) {
      const r = genRead(lv, rng, last);
      assert.ok(r.n >= 1 && r.n <= lv.max && r.n !== last);
      last = r.n;
    }
  }
  for (const lv of FINGER_LEVELS.filter(l => l.kind === 'friends')) {
    for (let i = 0; i < 300; i++) {
      const q = genFriend(lv, rng);
      assert.equal(q.choices.length, 4, `${lv.id} ${q.prompt} ${q.choices}`);
      assert.equal(new Set(q.choices).size, 4);
      assert.ok(q.choices.includes(q.answer));
      // The answer really does the same job: +n == +make −(make−n).
      const [a, b] = q.answer.split(' ').map(x => Number(x.replace('−', '-')));
      assert.equal(a + b, q.op === '+' ? q.n : -q.n);
      for (const c of q.choices.filter(c => c !== q.answer)) {
        const [x, y] = c.split(' ').map(v => Number(v.replace('−', '-')));
        assert.notEqual(x + y, a + b, `${c} would also be right`);
      }
    }
  }
});

test('stars: 5 of 5 is ★★★, 4 is ★★, 3 is ★', () => {
  assert.deepEqual([5, 4, 3, 2, 0].map(starsFor), [3, 2, 1, 0, 0]);
});
