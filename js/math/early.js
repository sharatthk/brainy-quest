// Early number skills: Doubles & Halves, and Number Families (fact families such as 5, 4, 1:
// 4 + 1 = 5, 1 + 4 = 5, 5 − 1 = 4, 5 − 4 = 1, and × ÷ families such as 3, 4, 12).
// Pure module (no DOM), unit tested. Each skill has three star tiers.
import { randInt, pick, shuffle } from '../shared/util.js';

const T = (label, gen) => ({ label, gen });
const big = s => `<span class="big-num">${s}</span>`;
const box = '<span class="qbox">?</span>';
const num = (prompt, answer, steps, extra = {}) => ({ kind: 'input', prompt, answer, steps, ...extra });
const choice = (prompt, choices, answer, steps, extra = {}) => ({ kind: 'choice', prompt, choices: [...new Set(choices)], answer, steps, ...extra });
// A + or − written one number below the other (same markup as stacked() in skills.js, kept local to avoid a cycle).
function stack(a, b, op) {
  return `<span class="stack-sum"><span></span><span class="sn">${a}</span><span class="so">${op}</span><span class="sn">${b}</span><span class="sr"></span><span></span><span class="sn sa">${box}</span></span>`;
}

// ---------------- Doubles & Halves ----------------

export function genDoubles(rng, level = 1) {
  const n = level === 1 ? randInt(rng, 1, 5) : level === 2 ? randInt(rng, 6, 10) : randInt(rng, 11, 50);
  return num(stack(n, n, '+'), 2 * n,
    [`A double is the same number added to itself: ${n} + ${n}.`, level === 3 && n % 10 !== 0 ? `Double the tens and the ones: ${n - (n % 10)} + ${n - (n % 10)} = ${2 * (n - (n % 10))} and ${n % 10} + ${n % 10} = ${2 * (n % 10)}, so ${n} + ${n} = ${2 * n}.` : `${n} + ${n} = ${2 * n}. That is ${n} pairs, or 2 groups of ${n}.`],
    { nums: [n, n], op: '+' });
}

export function genNearDoubles(rng, level = 1) {
  const n = level === 1 ? randInt(rng, 1, 5) : randInt(rng, 5, 9);
  const gap = level === 3 ? 2 : 1;
  const [a, b] = shuffle([n, n + gap], rng);
  const steps = gap === 1
    ? [`${n} and ${n + 1} are neighbors, so use a double you know: ${n} + ${n} = ${2 * n}.`, `${n + 1} is one more than ${n}, so add 1: ${2 * n} + 1 = ${2 * n + 1}.`]
    : [`${n} and ${n + 2} have ${n + 1} in the middle. Move 1 from the bigger to the smaller: ${n + 1} + ${n + 1}.`, `${n + 1} + ${n + 1} = ${2 * n + 2}, so ${a} + ${b} = ${2 * n + 2}.`];
  return num(stack(a, b, '+'), a + b, steps, { nums: [a, b], op: '+' });
}

export function genHalves(rng, level = 1) {
  if (level === 1) {
    const h = randInt(rng, 1, 10);
    return num(`What is <b>half</b> of ${big(2 * h)}?`, h, ['Half means 2 equal groups.', `Which number doubled makes ${2 * h}? ${h} + ${h} = ${2 * h}, so half of ${2 * h} is [[${h}]].`]);
  }
  if (level === 2) {
    const t = randInt(rng, 1, 4) * 2, o = randInt(rng, 1, 4) * 2, n = t * 10 + o;
    return num(`What is <b>half</b> of ${big(n)}?`, n / 2, [`Split ${n} into ${t * 10} and ${o}.`, `Half of ${t * 10} is ${t * 5}. Half of ${o} is ${o / 2}.`, `${t * 5} + ${o / 2} = ${n / 2}.`]);
  }
  const n = pick([randInt(rng, 1, 9) * 10, randInt(rng, 1, 9) * 100], rng);
  const odd = (n / 10) % 2 === 1 && n < 100;
  return num(`What is <b>half</b> of ${big(n)}?`, n / 2, odd
    ? [`${n} is ${n - 10} + 10.`, `Half of ${n - 10} is ${(n - 10) / 2}, and half of 10 is 5.`, `${(n - 10) / 2} + 5 = ${n / 2}.`]
    : [n >= 100 ? `Think in hundreds: half of ${n / 100} hundreds.` : `Think in tens: half of ${n / 10} tens.`, `Half of ${n} is ${n / 2}. Check: ${n / 2} + ${n / 2} = ${n}.`]);
}

export function genDoubleBig(rng, level = 1) {
  if (level === 1) {
    const t = randInt(rng, 1, 4), o = randInt(rng, 1, 4), n = t * 10 + o;
    return num(`What is <b>double</b> ${big(n)}?`, 2 * n, [`Double the tens: ${t * 10} + ${t * 10} = ${t * 20}.`, `Double the ones: ${o} + ${o} = ${2 * o}.`, `${t * 20} + ${2 * o} = ${2 * n}.`]);
  }
  if (level === 2) {
    const t = randInt(rng, 1, 4), o = randInt(rng, 5, 9), n = t * 10 + o;
    return num(`What is <b>double</b> ${big(n)}?`, 2 * n, [`Double the tens: ${t * 10} + ${t * 10} = ${t * 20}.`, `Double the ones: ${o} + ${o} = ${2 * o}. That is more than 10.`, `${t * 20} + ${2 * o} = ${2 * n}.`]);
  }
  if (rng() < 0.5) {
    const n = pick([125, 150, 175, 250, 225, 340, 415, 260], rng);
    return num(`What is <b>double</b> ${big(n)}?`, 2 * n, [`Split ${n} into ${n - (n % 100)} and ${n % 100}.`, `Double ${n - (n % 100)} is ${2 * (n - (n % 100))}. Double ${n % 100} is ${2 * (n % 100)}.`, `${2 * (n - (n % 100))} + ${2 * (n % 100)} = ${2 * n}.`]);
  }
  const n = pick([248, 364, 482, 126, 520, 846, 312, 690], rng);
  return num(`What is <b>half</b> of ${big(n)}?`, n / 2, [`Split ${n} into ${n - (n % 100)} and ${n % 100}.`, `Half of ${n - (n % 100)} is ${(n - (n % 100)) / 2}. Half of ${n % 100} is ${(n % 100) / 2}.`, `${(n - (n % 100)) / 2} + ${(n % 100) / 2} = ${n / 2}.`]);
}

// ---------------- Number Families ----------------

// A family house: the whole on the roof, the two parts below, with the facts' sign in the middle.
export function familyHouse(whole, a, b, sign = '+ −', hide = null) {
  const show = v => (v === hide ? '?' : v);
  const circle = (x, y, v, strong) => `<circle cx="${x}" cy="${y}" r="26" style="fill:${strong ? 'var(--brand)' : 'var(--card)'};stroke:var(--ink);stroke-width:3"/><text x="${x}" y="${y + 8}" text-anchor="middle" font-size="22" font-weight="800" style="fill:${strong ? '#fff' : 'var(--ink)'}">${show(v)}</text>`;
  return `<svg class="viz" viewBox="0 0 220 160" width="220" height="160" role="img" aria-label="number family: ${show(whole)} is made of ${show(a)} and ${show(b)}">`
    + '<polygon points="110,44 168,124 52,124" style="fill:color-mix(in srgb, var(--brand) 12%, transparent);stroke:var(--ink);stroke-width:2.5"/>'
    + `<text x="110" y="108" text-anchor="middle" font-size="18" font-weight="800" style="fill:var(--ink)">${sign}</text>`
    + circle(110, 40, whole, true) + circle(52, 124, a) + circle(168, 124, b) + '</svg>';
}

// +/− families: the whole and its two parts. Level 1 within 10, 2 within 20, 3 within 100.
export function genFamilyAdd(rng, level = 1) {
  const max = [10, 20, 100][level - 1];
  const [a, b] = (() => {
    for (;;) {
      const x = randInt(rng, 1, max - 1), y = randInt(rng, 1, max - 1);
      if (x + y <= max && x !== y && (level < 3 || x + y > 20)) return [x, y];
    }
  })();
  const w = a + b, fam = `${w}, ${a}, ${b}`;
  const facts = [`${a} + ${b} = ${w}`, `${b} + ${a} = ${w}`, `${w} − ${a} = ${b}`, `${w} − ${b} = ${a}`];
  const intro = `In the family ${fam}, ${w} is the whole and ${a} and ${b} are its parts.`;
  const kind = pick(['fill', 'fill', 'notin', 'missing'], rng);
  if (kind === 'notin') {
    const wrong = pick([`${a} + ${w} = ${a + w}`, `${w} + ${b} = ${w + b}`, `${a} − ${b} = ${Math.abs(a - b)}`.replace(/^(\d+) − (\d+)/, (m, x, y) => (Number(x) > Number(y) ? m : `${y} − ${x}`))], rng);
    return choice(`Which fact is <b>not</b> in the family ${big(fam)}?`, shuffle([wrong, ...shuffle(facts, rng).slice(0, 3)], rng), wrong,
      [intro, `Its 4 facts are: ${facts.join(', ')}.`, `${wrong} uses the numbers in a different way, so it is not in the family.`], { visual: familyHouse(w, a, b) });
  }
  if (kind === 'missing') {
    return num(`The number family has a whole of <b>${w}</b> and a part of <b>${a}</b>. What is the other part?`, b,
      ['The two parts add up to the whole.', `${w} − ${a} = ${b}. Check: ${a} + ${b} = ${w}.`], { visual: familyHouse(w, a, b, '+ −', b) });
  }
  const [shown, ans] = pick([
    [`${a} + ${b} = ${box}`, w], [`${b} + ${a} = ${box}`, w], [`${w} − ${a} = ${box}`, b], [`${w} − ${b} = ${box}`, a],
    [`${a} + ${box} = ${w}`, b], [`${w} − ${box} = ${a}`, b],
  ], rng);
  return num(`Use the number family in the picture to fill in the box.<br>${big(shown)}`, ans,
    [intro, 'Adding the two parts makes the whole. Taking one part from the whole leaves the other part.', `So the missing number is [[${ans}]]. All 4 facts: ${facts.join(', ')}.`], { visual: familyHouse(w, a, b) });
}

// × ÷ families. Level 1: ×2, ×5, ×10. Level 2: facts to 10 × 10. Level 3: facts to 12 × 12 and "not in the family".
export function genFamilyMul(rng, level = 1) {
  const a = level === 1 ? pick([2, 5, 10], rng) : randInt(rng, 2, level === 2 ? 10 : 12);
  const b = randInt(rng, 2, level === 2 ? 10 : level === 1 ? 10 : 12);
  const p = a * b, fam = `${p}, ${a}, ${b}`;
  const facts = a === b ? [`${a} × ${b} = ${p}`, `${p} ÷ ${a} = ${b}`] : [`${a} × ${b} = ${p}`, `${b} × ${a} = ${p}`, `${p} ÷ ${a} = ${b}`, `${p} ÷ ${b} = ${a}`];
  const intro = `In the family ${fam}, ${p} is the product and ${a} and ${b} are the factors.`;
  if (level === 3 && rng() < 0.4 && a !== b) {
    const wrong = pick([`${p} × ${a} = ${p * a}`, `${a} + ${b} = ${a + b}`, `${p} − ${a} = ${p - a}`], rng);
    return choice(`Which fact is <b>not</b> in the family ${big(fam)}?`, shuffle([wrong, ...shuffle(facts, rng).slice(0, 3)], rng), wrong,
      [intro, `Its facts are: ${facts.join(', ')}.`, `${wrong} is not one of them.`], { visual: familyHouse(p, a, b, '× ÷') });
  }
  const [shown, ans] = pick([
    [`${a} × ${b} = ${box}`, p], [`${p} ÷ ${a} = ${box}`, b], [`${p} ÷ ${b} = ${box}`, a], [`${a} × ${box} = ${p}`, b], [`${box} × ${b} = ${p}`, a],
  ], rng);
  return num(`Use the number family in the picture to fill in the box.<br>${big(shown)}`, ans,
    [intro, 'Multiplying the two factors makes the product. Dividing the product by one factor gives the other.', `So the missing number is [[${ans}]]. The facts: ${facts.join(', ')}.`], { visual: familyHouse(p, a, b, '× ÷') });
}

// ---------------- Units, skills and tiers ----------------

export const EARLY_UNITS = [
  { id: 'dbl', title: 'Doubles & Halves', emoji: '👯' },
  { id: 'fam', title: 'Number Families', emoji: '🏠' },
];
const M = (id, unit, title, emoji, requires, desc, tiers) => ({ id, unit, title, emoji, requires, desc, tiers });
const DEFS = [
  M('dbl-facts', 'dbl', 'Doubles', '👯', ['basic-add'], '4 + 4, 8 + 8',
    [T('Doubles to 5 + 5', r => genDoubles(r, 1)), T('Doubles to 10 + 10', r => genDoubles(r, 2)), T('Bigger doubles: 25 + 25', r => genDoubles(r, 3))]),
  M('dbl-near', 'dbl', 'Near doubles', '🧦', ['dbl-facts'], '6 + 7 is 6 + 6 + 1',
    [T('Small neighbors: 3 + 4', r => genNearDoubles(r, 1)), T('Bigger neighbors: 7 + 8', r => genNearDoubles(r, 2)), T('Two apart: 6 + 8', r => genNearDoubles(r, 3))]),
  M('dbl-halves', 'dbl', 'Halves', '🍰', ['dbl-facts'], 'Half of 8, half of 46',
    [T('Half of numbers to 20', r => genHalves(r, 1)), T('Half of 2-digit numbers', r => genHalves(r, 2)), T('Half of 30, 70, 300', r => genHalves(r, 3))]),
  M('dbl-big', 'dbl', 'Double & halve big numbers', '🏋️', ['dbl-halves', 'add-2d-c'], 'Double 47, half of 248',
    [T('Double 34', r => genDoubleBig(r, 1)), T('Double 47', r => genDoubleBig(r, 2)), T('3-digit doubles and halves', r => genDoubleBig(r, 3))]),
  M('fam-add', 'fam', 'Families for + and −', '🏠', ['basic-add'], '5, 4, 1: 4 + 1 = 5, 5 − 1 = 4',
    [T('Families to 10', r => genFamilyAdd(r, 1)), T('Families to 20', r => genFamilyAdd(r, 2)), T('Families to 100', r => genFamilyAdd(r, 3))]),
  M('fam-mul', 'fam', 'Families for × and ÷', '🏡', ['mul-facts'], '3, 4, 12: 3 × 4 = 12, 12 ÷ 4 = 3',
    [T('×2, ×5, ×10 families', r => genFamilyMul(r, 1)), T('Families to 10 × 10', r => genFamilyMul(r, 2)), T('Families to 12 × 12', r => genFamilyMul(r, 3))]),
];
export const EARLY_SKILLS = DEFS.map(({ tiers, ...s }) => ({ ...s, gen: tiers[1].gen }));
export const EARLY_TIERS = Object.fromEntries(DEFS.map(d => [d.id, d.tiers]));

// ---------------- Number families cheat sheet (1 to 20) ----------------

// Every + and − family of the whole n: [n, big part, small part], big part first, from n + 0 down.
export function familiesOf(n) {
  return Array.from({ length: Math.floor(n / 2) + 1 }, (_, small) => [n, n - small, small]);
}
// The facts of one family (2 when the parts are the same, 4 otherwise).
export function familyFacts([w, a, b]) {
  return a === b ? [`${a} + ${b} = ${w}`, `${w} − ${a} = ${b}`] : [`${a} + ${b} = ${w}`, `${b} + ${a} = ${w}`, `${w} − ${a} = ${b}`, `${w} − ${b} = ${a}`];
}
