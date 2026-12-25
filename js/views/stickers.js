// The sticker book screen.
import { h } from '../ui.js';
import { screen } from './common.js';
import { profile, save } from '../store.js';
import { award } from '../shared/rewards.js';
import { PAGES, PAGE_REWARD, ensureStickers, stickersForStars, completePages } from '../shared/stickers.js';

// One page per theme; missing stickers show as a mystery slot.
export function viewStickers() {
  const p = profile();
  stickersForStars(p, Math.random); // stars earned before stickers existed
  completePages(p).forEach(() => award({ coins: PAGE_REWARD }));
  save();
  const s = ensureStickers(p);
  const total = PAGES.reduce((n, pg) => n + pg.stickers.length, 0);
  const main = screen({ title: 'Sticker Book', back: '#/' });
  main.append(
    h('div', { class: 'quest-head' }, h('div', {}, h('h2', {}, `📒 ${s.owned.length} of ${total} stickers`),
      h('p', { class: 'muted' }, `Every star you earn gives you a new sticker. Fill a page for +${PAGE_REWARD} 🪙!`))),
    ...PAGES.map(pg => {
      const have = pg.stickers.filter(x => s.owned.includes(x)).length;
      return h('section', { class: `card sticker-page ${have === pg.stickers.length ? 'full' : ''}` },
        h('div', { class: 'sticker-head' }, h('h3', {}, `${pg.emoji} ${pg.title}`), h('small', { class: 'muted' }, have === pg.stickers.length ? 'Complete! ✅' : `${have}/${pg.stickers.length}`)),
        h('div', { class: 'sticker-grid' }, pg.stickers.map(x => s.owned.includes(x)
          ? h('span', { class: 'sticker' }, x)
          : h('span', { class: 'sticker missing', 'aria-label': 'not found yet' }, '?'))));
    }));
}
