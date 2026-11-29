import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { classClashes, ALLOWED } from '../tools/css-check.mjs';

test('no CSS class is both a component variant and styled on its own (unless allowed with a reason)', () => {
  const clashes = classClashes(readFileSync(new URL('../css/styles.css', import.meta.url), 'utf8'));
  for (const c of Object.keys(clashes)) assert.ok(ALLOWED[c], `.${c} is styled alone and as a variant of .${clashes[c].variantOf.join(', .')}: rename one`);
  for (const c of Object.keys(ALLOWED)) assert.ok(clashes[c], `ALLOWED lists .${c}, which no longer clashes: remove it`);
});

test('the clash check catches the Scratch card bug', () => {
  const c = classClashes('.hub-card { display: flex; }\n.hub-card.scratch { background: orange; }\n.scratch { width: 2rem; }\n.list .item { color: red; }\n.item.on { color: blue; }');
  assert.deepEqual(Object.keys(c), ['scratch']);
  assert.deepEqual(c.scratch.variantOf, ['hub-card']);
});

test('every lesson subject card class is safe to use on the home page', async () => {
  const { SUBJECTS } = await import('../js/lessons/subjects.js');
  const css = readFileSync(new URL('../css/styles.css', import.meta.url), 'utf8');
  for (const s of SUBJECTS) assert.match(css, new RegExp(`\\.hub-card\\.${s.cls}\\s*\\{`), `.hub-card.${s.cls} has a style`);
});
