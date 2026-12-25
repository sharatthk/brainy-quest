// Combines two copies of the saved state when two open tabs both changed it (pure, unit tested).
// `base` is the copy both tabs started from: a part only one tab changed keeps that change.
import { mergeDays } from '../sync/merge.js';

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
const keyOf = x => (isObj(x) && x.id !== undefined ? `id:${x.id}` : JSON.stringify(x));

// Running totals add up: 5 coins in one tab and 10 in the other make 15. Other numbers (best scores,
// review days) keep the bigger one.
const TOTALS = new Set(['coins', 'xp', 'answered', 'correct', 'sessions', 'perfectSessions', 'coinsEarned', 'purchases',
  'mathSessions', 'englishSessions', 'spellingSessions', 'meals']);

function mergeValue(key, base, ours, theirs) {
  if (same(ours, theirs) || same(theirs, base)) return ours;
  if (same(ours, base)) return theirs;
  // Both changed it. Never lose progress to a deletion.
  if (ours === undefined) return theirs;
  if (theirs === undefined) return ours;
  if (key === 'days' && isObj(ours) && isObj(theirs)) return mergeDays(ours, theirs, base);
  if (Array.isArray(ours) && Array.isArray(theirs)) return mergeList(Array.isArray(base) ? base : [], ours, theirs);
  if (isObj(ours) && isObj(theirs)) return mergeObject(isObj(base) ? base : {}, ours, theirs);
  if (typeof ours === 'number' && typeof theirs === 'number') {
    return TOTALS.has(key) && typeof base === 'number' ? ours + theirs - base : Math.max(ours, theirs);
  }
  return ours;
}

function mergeObject(base, ours, theirs) {
  const out = {};
  for (const k of new Set([...Object.keys(ours), ...Object.keys(theirs)])) {
    const v = mergeValue(k, base[k], ours[k], theirs[k]);
    if (v !== undefined) out[k] = v;
  }
  return out;
}

// Lists: items match by id (players, word lists, quests) or by value (stickers, things bought).
function mergeList(base, ours, theirs) {
  if ([...ours, ...theirs].some(x => typeof x === 'number' || typeof x === 'boolean')) return ours; // a history of answers, not a set
  const map = list => new Map(list.map(x => [keyOf(x), x]));
  const B = map(base), O = map(ours), T = map(theirs), out = [];
  for (const k of new Set([...O.keys(), ...T.keys()])) {
    const v = mergeValue('', B.get(k), O.get(k), T.get(k));
    if (v !== undefined) out.push(v);
  }
  return out;
}

// Each tab keeps its own current player, so a quiz never changes hands.
export function mergeState(base, ours, theirs) {
  const out = mergeObject(base, ours, theirs);
  out.currentId = out.profiles.some(p => p.id === ours.currentId) ? ours.currentId : out.profiles[0]?.id || null;
  return out;
}

// Copy `source` into `target` without replacing the objects inside it: an open screen may be holding them.
export function patchInPlace(target, source) {
  if (Array.isArray(target)) {
    const old = new Map(target.map(x => [keyOf(x), x]));
    target.splice(0, target.length, ...source.map(x => {
      const o = old.get(keyOf(x));
      return isObj(o) && isObj(x) ? patchInPlace(o, x) : x;
    }));
    return target;
  }
  for (const k of Object.keys(target)) if (!(k in source)) delete target[k];
  for (const [k, v] of Object.entries(source)) {
    const o = target[k];
    if ((isObj(o) && isObj(v)) || (Array.isArray(o) && Array.isArray(v))) patchInPlace(o, v);
    else target[k] = v;
  }
  return target;
}
