// Shop (spend coins on avatars, buddy gear and themes) and trophy case.
import { h, toast } from '../ui.js';
import { screen } from './common.js';
import { profile, save } from '../store.js';
import { ACHIEVEMENTS } from '../shared/achievements.js';
import { sfx } from '../shared/sound.js';
import { runAchievements } from '../shared/rewards.js';
import { confetti } from '../shared/confetti.js';
import { render as rerender } from '../router.js';
import { FREE_AVATARS, AVATARS, THEMES } from '../shared/shop.js';
import { SLOTS, gearInSlot, gearId, ensureBuddy, isWorn, toggleWear, wearItem, takeAllOff, wornList, OUTFITS, sameOutfit, saveOutfit, wearOutfit, forgetOutfit } from '../shared/buddy.js';
import { buddyFace } from './buddy.js';

function buy(id, price, apply) {
  const p = profile();
  if (p.owned.includes(id)) {
    apply(p);
    save();
    return rerender();
  }
  if (p.coins < price) return toast(`You need ${price - p.coins} more coins`, '🪙');
  p.coins -= price;
  p.owned.push(id);
  p.stats.purchases++;
  apply(p);
  save();
  sfx.fanfare();
  confetti({ count: 80 });
  toast('Bought it!', '🎉');
  runAchievements({ announce: true }); // e.g. Shopper
  rerender();
}

export function viewShop() {
  const p = profile();
  const main = screen({ title: 'Shop', back: '#/' });
  main.append(h('p', { class: 'muted' }, `You have ${p.coins} 🪙. Earn coins by answering questions, finishing sessions and unlocking achievements.`));
  main.append(h('h3', { class: 'unit-title' }, 'Buddies'),
    h('div', { class: 'shop-grid' },
      FREE_AVATARS.map(a => item(a, 'Free', p.avatar === a, true, () => { p.avatar = a; save(); rerender(); })),
      AVATARS.map(([a, price]) => item(a, p.owned.includes(`av:${a}`) ? 'Owned' : `${price} 🪙`, p.avatar === a, p.owned.includes(`av:${a}`), () => buy(`av:${a}`, price, x => (x.avatar = a))))));
  main.append(...gearSection(p).flat(2));
  main.append(h('h3', { class: 'unit-title' }, 'Themes'),
    h('div', { class: 'shop-grid' }, THEMES.map(([id, name, price, color]) => {
      const owned = price === 0 || p.owned.includes(`th:${id}`);
      return item(h('span', { class: 'swatch', style: { background: color } }), `${name} · ${owned ? 'Owned' : `${price} 🪙`}`, p.theme === id, owned, () => (owned ? (p.theme = id, save(), rerender()) : buy(`th:${id}`, price, x => (x.theme = id))));
    })));
}

function gearSection(p) {
  const b = ensureBuddy(p);
  const toggle = g => () => {
    toggleWear(b, g);
    save();
    rerender();
  };
  const worn = wornList(b);
  return [
    h('h3', { class: 'unit-title' }, 'Hats & gear'),
    h('div', { class: 'gear-head' }, buddyFace(p, { size: 'md' }), h('p', { class: 'muted small' }, `Dress up ${b.name}! Wear one thing in each group at the same time: tap an item you own to put it on or take it off. Some items hide in mystery chests.`)),
    h('h4', { class: 'gear-slot-title' }, 'My outfits'),
    h('div', { class: 'shop-grid' }, Array.from({ length: OUTFITS }, (_, i) => outfitCard(p, b, i, worn)), item('🚫', worn.length ? 'Take all off' : 'No gear', !worn.length, true, () => {
      takeAllOff(b);
      save();
      rerender();
    })),
    SLOTS.map(([slot, title]) => [
      h('h4', { class: 'gear-slot-title' }, title),
      h('div', { class: 'shop-grid' }, gearInSlot(slot).map(([g, name, price]) => {
        const owned = p.owned.includes(gearId(g));
        return item(g, `${name} · ${owned ? 'Owned' : `${price} 🪙`}`, isWorn(b, g), owned, owned ? toggle(g) : () => buy(gearId(g), price, x => wearItem(ensureBuddy(x), g)));
      })),
    ]),
  ];
}

// One saved look: tap to wear it, ✕ to forget it. An empty card saves what the buddy wears now.
function outfitCard(p, b, i, worn) {
  const o = b.outfits[i];
  const done = () => (save(), rerender());
  if (!o) {
    return h('button', { class: `shop-item ${worn.length ? 'owned' : ''}`, onclick: () => {
      if (!saveOutfit(b, i)) return toast(`Put something on ${b.name} first`, '👕');
      sfx.click();
      toast(`Saved outfit ${i + 1}!`, '💾');
      done();
    } }, h('span', { class: 'shop-icon' }, '💾'), h('small', {}, worn.length ? `Save as outfit ${i + 1}` : `Outfit ${i + 1}: empty`));
  }
  const on = sameOutfit(o, b.wear);
  return h('div', { class: 'outfit-wrap' },
    h('button', { class: `shop-item owned ${on ? 'active' : ''}`, onclick: () => (wearOutfit(b, i, p.owned), done()) },
      h('span', { class: 'shop-icon outfit-icons' }, SLOTS.map(([s]) => o[s]).filter(Boolean).join('')), h('small', {}, on ? 'Wearing ✓' : `Outfit ${i + 1}`)),
    h('button', { class: 'outfit-forget', 'aria-label': `Forget outfit ${i + 1}`, title: 'Forget this outfit', onclick: () => (forgetOutfit(b, i), done()) }, '✕'));
}

const item = (icon, label, active, owned, onclick) =>
  h('button', { class: `shop-item ${active ? 'active' : ''} ${owned ? 'owned' : ''}`, onclick }, h('span', { class: 'shop-icon' }, icon), h('small', {}, active ? 'Using ✓' : label));

export function viewTrophies() {
  const p = profile();
  const got = ACHIEVEMENTS.filter(a => p.achievements[a.id]).length;
  const main = screen({ title: 'Trophies', back: '#/' });
  main.append(h('p', { class: 'muted' }, `${got} of ${ACHIEVEMENTS.length} unlocked`),
    h('div', { class: 'trophy-grid' }, ACHIEVEMENTS.map(a => {
      const on = !!p.achievements[a.id];
      const [have, goal] = !on && a.progress ? a.progress(p) : [0, 0];
      return h('div', { class: `trophy ${on ? 'on' : ''}` }, h('span', { class: 'trophy-emoji' }, on ? a.emoji : '🔒'), h('b', {}, a.title), h('small', {}, a.desc),
        have ? h('div', { class: 'trophy-progress', role: 'progressbar', 'aria-valuenow': have, 'aria-valuemax': goal, 'aria-label': `${have} of ${goal}` },
          h('span', { class: 'trophy-bar' }, h('span', { style: { width: `${(100 * have) / goal}%` } })), h('small', {}, `${have} / ${goal}`)) : null,
        h('small', { class: 'muted' }, `+${a.coins} 🪙`));
    })));
}
