// Buddy pet: the player's avatar grows as they learn. Pure (no DOM), unit tested.
// Food = every star earned in any game + 1 per finished session ("meals").
import { pick } from './util.js';
import { LESSON_IDS } from '../lessons/ids.js';

export const DEFAULT_NAME = 'Pip';

export const STAGES = [
  { id: 'egg', name: 'Egg', at: 0 },
  { id: 'baby', name: 'Baby', at: 3 },
  { id: 'kid', name: 'Kid', at: 12 },
  { id: 'hero', name: 'Hero', at: 30 },
  { id: 'legend', name: 'Legend', at: 60 },
];

// Wearables sold in the shop as `gear:<emoji>`. [emoji, name, price, slot].
// The buddy wears one item per slot at the same time (a cap, shades, a scarf, a bow and a balloon).
export const SLOTS = [
  ['hat', 'Hats'], ['eyes', 'Glasses'], ['neck', 'Neck'], ['side', 'Clips'], ['hand', 'Things to hold'],
];
export const GEAR = [
  ['🎀', 'Bow', 40, 'side'], ['🧢', 'Cap', 60, 'hat'], ['🕶️', 'Shades', 80, 'eyes'], ['🎩', 'Top hat', 100, 'hat'],
  ['⛑️', 'Helmet', 120, 'hat'], ['🎓', 'Grad cap', 150, 'hat'], ['👑', 'Crown', 200, 'hat'],
  ['👒', 'Sun hat', 70, 'hat'], ['👓', 'Glasses', 60, 'eyes'], ['🥽', 'Goggles', 90, 'eyes'],
  ['🧣', 'Scarf', 60, 'neck'], ['👔', 'Tie', 70, 'neck'], ['🏅', 'Medal', 150, 'neck'],
  ['🌸', 'Flower', 40, 'side'], ['🦋', 'Butterfly', 80, 'side'], ['⭐', 'Star clip', 100, 'side'],
  ['🎈', 'Balloon', 50, 'hand'], ['🍦', 'Ice cream', 60, 'hand'], ['⚽', 'Ball', 70, 'hand'], ['🪁', 'Kite', 90, 'hand'],
  ['🧸', 'Teddy', 110, 'hand'], ['🪄', 'Magic wand', 160, 'hand'],
];
export const gearSlot = emoji => GEAR.find(g => g[0] === emoji)?.[3] || 'hat';
export const gearId = emoji => `gear:${emoji}`;
// One group's items, cheapest first (the order the shop shows them).
export const gearInSlot = slot => GEAR.filter(g => g[3] === slot).sort((x, y) => x[2] - y[2]);

// What the buddy wears, slot by slot: { hat: '🧢', eyes: '🕶️' }. Worn items in slot order.
export const wornList = b => SLOTS.map(([s]) => b?.wear?.[s]).filter(Boolean);
export const isWorn = (b, emoji) => b?.wear?.[gearSlot(emoji)] === emoji;

// Tap an item: wear it (swapping out whatever is in its slot), or take it off if it is already on.
export function toggleWear(b, emoji) {
  const slot = gearSlot(emoji);
  if (b.wear[slot] === emoji) delete b.wear[slot];
  else b.wear[slot] = emoji;
  b.gear = wornList(b)[0] || null; // older app versions show this one item
  return isWorn(b, emoji);
}

export function wearItem(b, emoji) {
  if (!isWorn(b, emoji)) toggleWear(b, emoji);
}

export function takeAllOff(b) {
  b.wear = {};
  b.gear = null;
}

// Saved outfits: up to 3 looks (a copy of `wear`) the kid can put back on with one tap.
export const OUTFITS = 3;
export const sameOutfit = (a, b) => SLOTS.every(([s]) => (a?.[s] || null) === (b?.[s] || null));

export function saveOutfit(b, i) {
  if (!wornList(b).length) return false;
  b.outfits[i] = { ...b.wear };
  return true;
}

// Only items still owned go on (an outfit may come from another device or an older profile).
export function wearOutfit(b, i, owned = []) {
  const o = b.outfits[i];
  if (!o) return false;
  b.wear = Object.fromEntries(SLOTS.map(([s]) => [s, o[s]]).filter(([s, e]) => e && gearSlot(e) === s && owned.includes(gearId(e))));
  b.gear = wornList(b)[0] || null;
  return true;
}

export function forgetOutfit(b, i) {
  b.outfits[i] = null;
}

// Fills in missing buddy fields (profiles from older versions or other devices may lack them).
export function ensureBuddy(p) {
  p.buddy ||= {};
  const b = p.buddy;
  b.name ||= DEFAULT_NAME;
  b.meals ||= 0;
  b.gear ||= null;
  // Older profiles (and older app versions on other devices) keep a single `gear` item.
  if (!b.wear || typeof b.wear !== 'object') b.wear = b.gear ? { [gearSlot(b.gear)]: b.gear } : {};
  if (!Array.isArray(b.outfits)) b.outfits = [];
  b.fedDay ||= null;
  if (b.stage == null) b.stage = stageFor(buddyFood(p));
  return b;
}

const sum = xs => xs.reduce((s, x) => s + (Number(x) || 0), 0);

// Every star earned in any game (math skills, English units, spelling lists).
export function totalStars(p) {
  const math = sum(Object.values(p.math?.skills || {}).map(r => r?.stars));
  const lessons = sum(LESSON_IDS.flatMap(id => Object.values(p[id]?.units || {}).map(r => r?.stars)));
  const spell = sum(Object.values(p.spelling?.stars || {}));
  return math + lessons + spell;
}

export function buddyFood(p) {
  return totalStars(p) + (p.buddy?.meals || 0);
}

// Index into STAGES for a food count.
export function stageFor(food) {
  let i = 0;
  while (i + 1 < STAGES.length && food >= STAGES[i + 1].at) i++;
  return i;
}

// { stage, next (null at the last stage), into, need, pct } for the "next stage" bar.
export function stageProgress(food) {
  const i = stageFor(food);
  const stage = STAGES[i], next = STAGES[i + 1] || null;
  if (!next) return { stage, next, into: 0, need: 0, left: 0, pct: 1 };
  const into = food - stage.at, need = next.at - stage.at;
  return { stage, next, into, need, left: need - into, pct: into / need };
}

export const mood = (buddy, today) => (buddy?.fedDay === today ? 'happy' : 'hungry');

export const LINES = {
  start: ["Let's do this!", 'I believe in you!', 'Ready, set, learn!', 'Brain power, go!'],
  right: ['Yay!', 'You got it!', 'Woohoo!', 'Nice one!', 'Yum, brain food!', 'High five!', 'So smart!'],
  streak: ["You're on fire!", 'Unstoppable!', 'Wow, wow, wow!', 'Keep it going!', 'Super streak!'],
  wrong: ["Oops, let's look!", "That's okay, we learn!", "Almost! Let's see how.", 'Mistakes help us grow!', "Let's figure it out!", 'Good try! Keep going!'],
};

// A short speech-bubble line. kind: 'start' | 'right' | 'wrong'; streak = right answers in a row.
export function reaction(kind, streak = 0, rng = Math.random) {
  if (kind === 'right' && streak >= 3) {
    if (streak % 5 === 0) return { text: "You're on fire!", face: 'fire' };
    return { text: pick(LINES.streak, rng), face: 'fire' };
  }
  if (kind === 'wrong') return { text: pick(LINES.wrong, rng), face: 'oops' };
  if (kind === 'start') return { text: pick(LINES.start, rng), face: 'cheer' };
  return { text: pick(LINES.right, rng), face: 'cheer' };
}
