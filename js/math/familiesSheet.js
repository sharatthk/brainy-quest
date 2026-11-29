// Number families cheat sheet: every + and − family for the wholes 1 to 20. A table of all families,
// and for one picked number its family houses with all their facts. Prints cleanly.
import { h } from '../ui.js';
import { screen } from '../views/common.js';
import { familiesOf, familyFacts, familyHouse } from './early.js';

export function viewFamilies({ n } = {}) {
  const pickN = Math.min(20, Math.max(1, Number(n) || 10));
  const main = screen({ title: 'Number families 1 to 20', back: '#/math', cls: 'fam-sheet' });
  const nums = Array.from({ length: 20 }, (_, i) => i + 1);
  main.append(
    h('section', { class: 'card stack' },
      h('h2', {}, '🏠 Number families cheat sheet'),
      h('p', { class: 'muted' }, 'A family is a whole and the two parts that make it. 5, 4, 1 is a family: 4 + 1 = 5, 1 + 4 = 5, 5 − 1 = 4, 5 − 4 = 1.'),
      h('div', { class: 'row fam-actions' },
        h('a', { class: 'btn alt', href: '#/math/play/practice/fam-add/1' }, 'Practice families ›'),
        h('button', { class: 'btn outline no-print', onclick: () => window.print() }, '🖨️ Print'))),
    // One number in detail
    h('section', { class: 'card stack' },
      h('h3', {}, `Families of ${pickN}`),
      h('div', { class: 'fam-picker no-print', role: 'group', 'aria-label': 'Pick a number' },
        nums.map(k => h('a', { class: `fam-num ${k === pickN ? 'on' : ''}`, href: `#/math/families/${k}`, 'aria-current': k === pickN ? 'true' : null }, String(k)))),
      h('div', { class: 'fam-grid' }, familiesOf(pickN).map(f => h('div', { class: 'fam-card' },
        h('div', { class: 'viz-wrap', html: familyHouse(...f) }),
        h('ul', { class: 'fam-facts' }, familyFacts(f).map(t => h('li', {}, t))))))),
    // Every family at a glance
    h('section', { class: 'card stack' },
      h('h3', {}, 'All families from 1 to 20'),
      h('p', { class: 'muted small' }, 'Each row is a whole number and every pair of parts that makes it.'),
      h('div', { class: 'table-wrap' }, h('table', { class: 'fam-table' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Whole'), h('th', {}, 'Parts'))),
        h('tbody', {}, nums.map(k => h('tr', { class: k === pickN ? 'on' : '' },
          h('th', {}, h('a', { href: `#/math/families/${k}` }, String(k))),
          h('td', {}, familiesOf(k).map(([, a, b]) => h('span', { class: 'fam-pair' }, `${a} + ${b}`))))))))));
}
