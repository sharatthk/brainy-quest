// Pictures for the Learn it "big idea" cards: place value, rounding on a number line, doubles and halves,
// fractions, percents, number lines, families and geometry. Pure SVG strings in theme colors.
import { fracBar, percentGrid } from './skills.js';
import { familyHouse } from './early.js';
import { figure, quad, transversal, anglePair, areaShape, circleFig, solid } from './geoviz.js';

const svg = (w, h, label, body) => `<svg class="viz" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}">${body}</svg>`;
const text = (x, y, s, size = 14, weight = 700, fill = 'var(--ink)') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="${weight}" style="fill:${fill}">${s}</text>`;
const dot = (x, y, r = 9, fill = 'var(--brand)') => `<circle cx="${x}" cy="${y}" r="${r}" style="fill:${fill}"/>`;
const line = (x1, y1, x2, y2, w = 2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:var(--ink);stroke-width:${w}"/>`;

// 4,302 in a place-value chart.
export function placeValueChart(n = 4302) {
  const heads = ['thousands', 'hundreds', 'tens', 'ones'], d = String(n).padStart(4, '0').split('');
  let b = '';
  heads.forEach((h, i) => {
    const x = 10 + i * 78;
    b += `<rect x="${x}" y="10" width="74" height="30" rx="8" style="fill:color-mix(in srgb, var(--brand) 22%, transparent)"/>` + text(x + 37, 30, h, 11);
    b += `<rect x="${x}" y="46" width="74" height="52" rx="8" style="fill:var(--card);stroke:var(--line);stroke-width:2"/>` + text(x + 37, 82, d[i], 28, 800);
  });
  return svg(324, 106, `${n} in a place value chart`, b);
}

// A number line from lo to hi with `n` marked and an arrow to the closer end.
export function roundingLine(lo = 40, hi = 50, n = 47) {
  const x = v => 20 + ((v - lo) / (hi - lo)) * 280, to = n - lo >= (hi - lo) / 2 ? hi : lo;
  let b = line(20, 70, 300, 70, 3);
  for (let v = lo; v <= hi; v++) b += line(x(v), v === lo || v === hi ? 60 : 64, x(v), v === lo || v === hi ? 80 : 76, v === lo || v === hi ? 3 : 1.5) + (v === lo || v === hi || v === n ? text(x(v), 100, v, v === n ? 15 : 14, 800) : '');
  b += dot(x(n), 70, 8) + `<path class="rl-arc" pathLength="1" d="M ${x(n)} 50 Q ${(x(n) + x(to)) / 2} 22 ${x(to)} 50" style="stroke:var(--brand);stroke-width:3;fill:none"/>` + `<polygon class="rl-head" points="${x(to)},56 ${x(to) - 7},44 ${x(to) + 7},44" style="fill:var(--brand)"/>`;
  b += text(x(lo + (hi - lo) / 2), 120, `halfway: ${lo + (hi - lo) / 2}`, 11, 600, 'var(--muted)') + line(x(lo + (hi - lo) / 2), 62, x(lo + (hi - lo) / 2), 78, 1);
  return svg(320, 128, `${n} is closer to ${to}`, b).replace('class="viz"', 'class="viz anim round-line"');
}

// n dots split into two equal groups (a half).
export function twoGroups(each = 4) {
  let b = '';
  for (let g = 0; g < 2; g++) {
    const x0 = 20 + g * 150;
    b += `<rect x="${x0}" y="10" width="130" height="64" rx="14" style="fill:color-mix(in srgb, var(--brand) 12%, transparent);stroke:var(--line);stroke-width:2"/>`;
    for (let i = 0; i < each; i++) b += dot(x0 + 20 + (i % 4) * 30, 30 + Math.floor(i / 4) * 24);
    b += text(x0 + 65, 92, `half: ${each}`, 13);
  }
  return svg(320, 100, `${2 * each} split into two groups of ${each}`, b);
}

// Mirror doubles, one step at a time: { svg, say } for n (1 to 10) at step 0 to 3. Dots stand in rows of 5 left of a mirror,
// the mirror shows as many, then the sum appears, then one extra dot makes the near double. The sum is in neither the
// picture's label nor the words before step 2.
export const MIRROR_STEPS = 4;
export function mirrorDouble(n, step) {
  const GAP = 26, MID = 170, rows = Math.ceil((n + 1) / 5), foot = rows * GAP + 38;
  const at = i => [MID - 26 - (i % 5) * GAP, 24 + Math.floor(i / 5) * GAP]; // from the mirror outwards, so both sides match
  const across = ([x, y]) => [2 * MID - x, y];
  const spots = Array.from({ length: n }, (_, i) => at(i));
  let b = `<line x1="${MID}" y1="6" x2="${MID}" y2="${foot - 28}" stroke-dasharray="6 5" style="stroke:var(--muted);stroke-width:3"/>`;
  b += spots.map(([x, y]) => dot(x, y)).join('');
  if (step >= 1) b += `<g class="${step === 1 ? 'mirror-new' : ''}">${spots.map(p => dot(...across(p), 9, 'color-mix(in srgb, var(--brand) 60%, var(--card))')).join('')}</g>`;
  if (step >= 3) b += `<g class="mirror-new">${dot(...across(at(n)), 9, 'var(--good)')}</g>`;
  const sum = step === 2 ? `${n} + ${n} = ${2 * n}` : step >= 3 ? `${n} + ${n + 1} = ${2 * n + 1}` : '';
  if (sum) b += text(MID, foot, sum, 24, 800);
  const dots = n === 1 ? '1 dot' : `${n} dots`;
  const [label, say] = [
    [`${dots} on the left of a mirror`, `Here ${n === 1 ? 'is' : 'are'} ${dots}. What will the mirror show?`],
    [`${dots} on the left of a mirror and ${n} on the right`, `The mirror shows ${n} more. How many dots are there now?`],
    [`${dots} on each side of a mirror: ${n} + ${n} = ${2 * n}`, `${n} + ${n} = ${2 * n}. A double is always even, because every dot has a partner.`],
    [`${dots} on the left of a mirror and ${n + 1} on the right: ${n} + ${n + 1} = ${2 * n + 1}`, `One extra dot has no partner: ${n} + ${n + 1} = ${2 * n + 1}. That is a near double.`],
  ][step];
  return { svg: svg(2 * MID, foot + 10, label, b), say };
}

// Two fraction bars that show the same amount (equivalent fractions).
export function equalBars() {
  return `<div class="viz-stack">${fracBar(1, 2, 240, 34)}${fracBar(2, 4, 240, 34)}${fracBar(4, 8, 240, 34)}</div>`;
}

// A number line from −5 to 5.
export function intLine() {
  const x = v => 20 + (v + 5) * 28;
  let b = line(10, 40, 310, 40, 3);
  for (let v = -5; v <= 5; v++) b += line(x(v), 32, x(v), 48, v === 0 ? 3 : 1.5) + text(x(v), 70, v < 0 ? `−${-v}` : v, 13, v === 0 ? 800 : 600);
  b += text(x(-3), 20, 'smaller ←', 12, 700, 'var(--muted)') + text(x(3), 20, '→ bigger', 12, 700, 'var(--muted)');
  return svg(320, 80, 'a number line from −5 to 5', b);
}

// Equal groups that pop in one at a time, each with the running count (5, 10, 15, 20) and then the fact.
// `item` is one thing in a group; `whole` shows each group as a single picture (a hand is 5 fingers);
// `group` draws one group as given HTML (nine dots and a crossed-out tenth); `pick` lights up only the first groups (3 of 4 groups for 3/4 of 20); `sum` replaces the times fact.
// Tap to replay (class "anim", see js/shared/teach.js).
export function skipRows(groups, size, item = '●', { whole = false, group = null, pick = groups, sum = `${groups} × ${size} = ${groups * size}` } = {}) {
  let b = '';
  for (let g = 0; g < groups; g++) {
    const on = g < pick;
    b += `<div class="sr-group${on ? '' : ' sr-off'}" style="--i:${g}"><span class="sr-items">${group ?? (whole ? item : item.repeat(size))}</span><b class="sr-count">${on ? (g + 1) * size : ''}</b></div>`;
  }
  return `<div class="skip-rows anim${whole ? ' across' : ''}" role="img" aria-label="${sum}">${b}<div class="sr-sum" style="--i:${groups}">${sum}</div></div>`;
}

const PICS = {
  'mul-10s': () => skipRows(3, 10, '●'),
  'mul-5s': () => skipRows(4, 5, '🖐️', { whole: true }),
  'mul-2s': () => skipRows(4, 2, '🧦', { whole: true }),
  'mul-9s': () => skipRows(3, 9, '●', { group: `${'●'.repeat(9)}<s class="sr-gone">●</s>`, sum: '3 × 9 = 30 − 3 = 27' }),
  'mul-11s': () => skipRows(3, 11, '●'),
  'mul-3s': () => skipRows(4, 3, '☘️', { whole: true }),
  'mul-4s': () => skipRows(3, 4, '●', { group: '●●<b class="sr-extra">●●</b>', sum: '3 × 4 = 6 + 6 = 12' }),
  'mul-6s': () => skipRows(3, 6, '●', { group: '●●●●●<b class="sr-extra">●</b>', sum: '3 × 6 = 15 + 3 = 18' }),
  'mul-7s': () => skipRows(3, 7, '●', { group: '●●●●●<b class="sr-extra">●●</b>', sum: '3 × 7 = 15 + 6 = 21' }),
  'mul-8s': () => skipRows(2, 8, '🐙', { whole: true }),
  'div-facts': () => skipRows(3, 4, '🍪', { sum: '12 shared by 3 = 4 each' }),
  'frac-of': () => skipRows(4, 5, '●', { pick: 3, sum: '3/4 of 20 = 15' }),
  'mul-facts': () => skipRows(4, 3, '🍎'),
  'num-place': () => placeValueChart(4302),
  'num-round': () => roundingLine(40, 50, 47),
  'dbl-halves': () => twoGroups(4),
  'basic-bonds': () => familyHouse(10, 7, 3),
  'fam-add': () => familyHouse(5, 4, 1),
  'fam-mul': () => familyHouse(12, 3, 4, '× ÷'),
  'frac-id': () => fracBar(3, 4, 240, 40),
  'frac-equiv': equalBars,
  'pct-intro': () => percentGrid(25),
  'int-line': intLine,
  'int-add': intLine,
  'geo-basics': () => figure('ray', -8),
  'geo-shapes': () => quad('rhombus'),
  'geo-transversal': () => transversal(55, [2, 6]),
  'geo-angles': () => anglePair(35, 90),
  'geo-area': () => areaShape('triangle', { b: 9, h: 6 }, 'cm'),
  'geo-circle': () => circleFig('radius', 5, 'cm'),
  'geo-volume': () => solid('box', { l: 'l', w: 'w', h: 'h' }),
  'geo-3d': () => solid('square pyramid'),
  'geo-volume2': () => solid('cone', { r: 'r', h: 'h' }),
};

export const learnPic = id => (PICS[id] ? PICS[id]() : null);
