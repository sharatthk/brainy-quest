// Finger Math: counting to 99 on two hands, the "friends" combinations, and Flash Sums (numbers that appear one
// at a time and disappear; the player keeps a running total and types the final result). Pure (no DOM), unit tested.
//
// Hands: the right hand shows ones (each finger 1, thumb 5), the left hand shows tens (each finger 10, thumb 50).
import { randInt, pick, shuffle } from '../shared/util.js';

// One hand showing 0 to 9: { thumb: true when the 5 is up, fingers: 0 to 4 }.
export const handOf = v => ({ thumb: v >= 5, fingers: v % 5 });
// Both hands for 0 to 99.
export const handsOf = n => ({ tens: handOf(Math.floor(n / 10) % 10), ones: handOf(n % 10) });

// Five friends (make 5) and ten friends (make 10): the swap when a hand has no room.
//   +4 = +5 −1, −4 = −5 +1;  +9 = +10 −1, −9 = −10 +1.
export const FIVE_FRIENDS = [1, 2, 3, 4].map(n => ({ n, friend: 5 - n }));
export const TEN_FRIENDS = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => ({ n, friend: 10 - n }));
export const friendMove = (n, op, make) => (op === '+' ? `+${make} −${make - n}` : `−${make} +${make - n}`);

// Levels, easiest first. kind: read (what number do the hands show?), friends (which swap?), flash (Flash Sums).
// Flash: count numbers, each picked from [lo, hi] (a step of 10 for tens), minus allowed or not, shown for ms each;
// the running total stays within [0, max].
export const FINGER_LEVELS = [
  { id: 'r1', kind: 'read', title: 'Read the hands: 0 to 9', emoji: '✋', max: 9, blurb: 'Right hand only: fingers are 1, the thumb is 5' },
  { id: 'r2', kind: 'read', title: 'Read the hands: 0 to 99', emoji: '🙌', max: 99, blurb: 'Left hand tens, right hand ones' },
  { id: 'f5', kind: 'friends', title: 'Five friends', emoji: '🖐️', make: 5, blurb: '+4 is +5 −1, and more swaps' },
  { id: 'f10', kind: 'friends', title: 'Ten friends', emoji: '🔟', make: 10, blurb: '+9 is +10 −1, and more swaps' },
  { id: '1', kind: 'flash', title: 'First flash', emoji: '⚡', count: 3, lo: 1, hi: 4, minus: false, max: 20, ms: 1600, blurb: '3 small numbers to add' },
  { id: '2', kind: 'flash', title: 'Up to 9', emoji: '🌟', count: 3, lo: 1, hi: 9, minus: false, max: 30, ms: 1500, blurb: '3 numbers up to 9' },
  { id: '3', kind: 'flash', title: 'Plus and minus', emoji: '➕', count: 4, lo: 1, hi: 9, minus: true, max: 30, ms: 1400, blurb: '4 numbers, some taken away' },
  { id: '4', kind: 'flash', title: 'Tens', emoji: '🔢', count: 4, lo: 10, hi: 50, step: 10, minus: true, max: 99, ms: 1300, blurb: '10, 20, 30... up and down' },
  { id: '5', kind: 'flash', title: 'Two-digit adds', emoji: '🚀', count: 3, lo: 10, hi: 30, minus: false, max: 99, ms: 1600, blurb: 'Like 10, +15, +22' },
  { id: '6', kind: 'flash', title: 'Two-digit plus and minus', emoji: '🎢', count: 4, lo: 10, hi: 40, minus: true, max: 99, ms: 1500, blurb: '4 two-digit numbers' },
  { id: '7', kind: 'flash', title: 'Fast five', emoji: '💨', count: 5, lo: 1, hi: 9, minus: true, max: 40, ms: 1000, blurb: '5 quick one-digit numbers' },
  { id: '8', kind: 'flash', title: 'Flash master', emoji: '👑', count: 5, lo: 10, hi: 60, minus: true, max: 199, ms: 1100, blurb: '5 two-digit numbers, fast' },
];
export const fingerLevel = id => FINGER_LEVELS.find(l => l.id === String(id));
export const ROUNDS = 5;

// Flash Sums: { nums: [10, 15, -8, ...], total, running: [10, 25, 17, ...] }. The first number is always added.
export function genFlash(level, rng = Math.random) {
  const step = level.step || 1;
  const val = () => randInt(rng, level.lo / step, level.hi / step) * step;
  for (;;) {
    const nums = [val()];
    let total = nums[0];
    const running = [total];
    let ok = true;
    for (let i = 1; i < level.count && ok; i++) {
      const v = val();
      const sign = level.minus && total - v >= 0 && rng() < 0.45 ? -1 : 1;
      if (total + sign * v > level.max) ok = sign === -1;
      total += sign * v;
      nums.push(sign * v);
      running.push(total);
    }
    if (ok && total >= 0 && total <= level.max && running.every(t => t >= 0 && t <= level.max)) return { nums, total, running };
  }
}

// "What number do these hands show?": a number in [0, max] (never the same as the last one).
export function genRead(level, rng = Math.random, last = -1) {
  let n;
  do n = randInt(rng, level.max > 9 ? 10 : 1, level.max); while (n === last);
  return { n, hands: handsOf(n) };
}

// "Adding 4 with no room on the hand: which swap?": { prompt, answer, choices, why }.
export function genFriend(level, rng = Math.random) {
  const make = level.make, list = make === 5 ? FIVE_FRIENDS : TEN_FRIENDS, { n } = pick(list, rng);
  const op = rng() < 0.6 ? '+' : '−';
  const answer = friendMove(n, op, make);
  // Believable mistakes: mixing up the signs, using the number instead of its friend, a neighbouring friend.
  const back = make - n;
  const wrong = new Set([
    op === '+' ? `+${make} +${back}` : `−${make} −${back}`,
    op === '+' ? `+${make} −${n}` : `−${make} +${n}`,
    friendMove(n < make - 1 ? n + 1 : n - 1, op, make),
    friendMove(n > 1 ? n - 1 : n + 1, op, make),
  ]);
  wrong.delete(answer);
  const choices = shuffle([answer, ...[...wrong].slice(0, 3)], rng);
  return {
    prompt: op === '+' ? `Adding ${n}, but there is no room on the hand. Which swap does the same job?` : `Taking away ${n}, but not enough fingers are up. Which swap does the same job?`,
    n, op, answer, choices,
    why: `${n} and ${make - n} are ${make === 5 ? 'five' : 'ten'} friends (${n} + ${make - n} = ${make}). So ${op}${n} is the same as ${answer}.`,
  };
}

// Stars for a level from right answers out of ROUNDS: 5 → ★★★, 4 → ★★, 3 → ★.
export const starsFor = correct => (correct >= 5 ? 3 : correct >= 4 ? 2 : correct >= 3 ? 1 : 0);

// The steps after a Flash Sums miss: "10, +15 makes 25, −8 makes 17".
export function flashSteps({ nums, running }) {
  return [`Start with ${nums[0]}.`, ...nums.slice(1).map((v, i) => `${v > 0 ? '+' : '−'}${Math.abs(v)} makes ${running[i + 1]}.`)];
}
