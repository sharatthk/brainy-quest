import test from 'node:test';
import assert from 'node:assert/strict';
import { mirrorDouble, MIRROR_STEPS } from '../js/math/learnviz.js';

test('mirror doubles: dots, sums and words at every step, from 1 to 10', () => {
  assert.equal(MIRROR_STEPS, 4);
  const dots = svg => svg.match(/<circle/g).length;
  for (let n = 1; n <= 10; n++) {
    const [one, two, three, four] = [0, 1, 2, 3].map(k => mirrorDouble(n, k));
    assert.deepEqual([one, two, three, four].map(x => dots(x.svg)), [n, 2 * n, 2 * n, 2 * n + 1]);
    assert.ok(three.svg.includes(`>${n} + ${n} = ${2 * n}</text>`) && three.say.includes(`${n} + ${n} = ${2 * n}`));
    assert.ok(four.svg.includes(`>${n} + ${n + 1} = ${2 * n + 1}</text>`) && four.say.includes(`= ${2 * n + 1}`));
    // The first two steps ask, so neither the words nor the picture's label may give the sum away.
    for (const x of [one, two]) {
      const label = x.svg.match(/aria-label="([^"]*)"/)[1];
      assert.ok(!/=/.test(label + x.say) && !new RegExp(`\\b${2 * n}\\b`).test(label + x.say) && !x.svg.includes('</text>'), `${n}: ${label} ${x.say}`);
    }
    // Every dot stays inside the picture, and no two dots share a spot.
    const [, w, hgt] = four.svg.match(/viewBox="0 0 (\d+) (\d+)"/).map(Number);
    const spots = [...four.svg.matchAll(/cx="(-?\d+)" cy="(-?\d+)"/g)].map(m => [Number(m[1]), Number(m[2])]);
    assert.ok(spots.every(([x, y]) => x >= 9 && x <= w - 9 && y >= 9 && y <= hgt - 40), `${n}: a dot is cut off`);
    assert.equal(new Set(spots.map(String)).size, 2 * n + 1);
  }
});
