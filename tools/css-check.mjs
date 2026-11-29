#!/usr/bin/env node
// CSS class clash check: a class used as a variant of a component (`.hub-card.scratch`) that is also styled on its own
// somewhere else (`.scratch { width: ... }`) picks up both styles. That squashed the Scratch Studio home card once.
//   node tools/css-check.mjs        # lists clashes; exit 1 if there is one not in ALLOWED
// Also run by tests/css.test.mjs (so by `node --test` and tools/release-check.sh).
import { readFileSync } from 'node:fs';

// Classes that are meant to work both ways, each with the reason.
export const ALLOWED = {
  small: 'a text-size utility; .btn.small and .answer-input.small use the same meaning',
  ghost: 'an invisible placeholder everywhere (.icon-btn.ghost and .stack-sum .ghost)',
  'step-piece': 'an order-question piece, styled as a piece and inside a steps list',
};

// { class: { alone: [selectors styling it by itself], variantOf: [base classes] } } for classes that are both.
export function classClashes(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const selectors = [];
  for (const m of text.matchAll(/([^{}]+)\{/g)) {
    const s = m[1].trim();
    if (!s.startsWith('@') && !/^(from|to|\d+%)\b/.test(s)) s.split(',').forEach(x => selectors.push(x.trim()));
  }
  const alone = new Map(), variant = new Map();
  const add = (map, k, v) => (map.get(k) || map.set(k, new Set()).get(k)).add(v);
  for (const sel of selectors) {
    const parts = sel.split(/\s*[\s>+~]\s*/).filter(Boolean);
    parts.forEach((part, i) => {
      const classes = [...part.replace(/:.*$/, '').matchAll(/\.([\w-]+)/g)].map(m => m[1]);
      const last = i === parts.length - 1; // the element this rule styles
      if (last && classes.length === 1 && /^\.[\w-]+$/.test(part.replace(/:.*$/, ''))) add(alone, classes[0], sel);
      if (classes.length > 1) classes.slice(1).forEach(c => add(variant, c, classes[0]));
    });
  }
  const out = {};
  for (const [c, bases] of variant) if (alone.has(c)) out[c] = { alone: [...alone.get(c)], variantOf: [...bases] };
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const clashes = classClashes(readFileSync(new URL('../css/styles.css', import.meta.url), 'utf8'));
  let bad = 0;
  for (const [c, { alone, variantOf }] of Object.entries(clashes)) {
    const ok = ALLOWED[c];
    if (!ok) bad++;
    console.log(`${ok ? 'OK   ' : 'CLASH'} .${c}: styled alone (${alone[0]}) and as a variant of ${variantOf.map(b => `.${b}`).join(', ')}${ok ? ` (${ok})` : ''}`);
  }
  console.log(bad ? `\n${bad} class clash(es): rename the variant class, or add it to ALLOWED in tools/css-check.mjs with the reason.` : 'No class clashes.');
  process.exit(bad ? 1 : 0);
}
