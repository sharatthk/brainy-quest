#!/usr/bin/env node
// CSS checks.
// 1. Class clashes: a class used as a variant of a component (`.hub-card.scratch`) that is also styled on its own
// somewhere else (`.scratch { width: ... }`) picks up both styles. That squashed the Scratch Studio home card once.
// 2. Unstyled classes: a class the app sets in JS (`h('div', { class: 'x' })`, `class="x"`, `classList.add('x')`) that no
//    CSS rule styles and nothing looks up (tests/e2e or a querySelector) is a typo or a leftover.
//   node tools/css-check.mjs        # lists both; exit 1 on a clash not in ALLOWED or an unstyled class not in UNSTYLED_OK
// Also run by tests/css.test.mjs (so by `node --test` and tools/release-check.sh).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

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

// Classes set in JS on purpose with no style and no lookup, each with the reason.
// Example: hook: 'set for screen readers only'. Empty: every class set in JS is styled or looked up today.
export const UNSTYLED_OK = {};

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const filesIn = (dir, ext) => readdirSync(dir).flatMap(f => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? filesIn(p, ext) : p.endsWith(ext) ? [p] : [];
});

// Classes set in JS: { class: [files] }. Pieces next to a ${...} (like `st-${stage}`) are built at run time and skipped.
export function classesSetInJs(sources) {
  const out = {};
  const add = (c, f) => /^[a-z][\w-]*[a-z0-9]$/i.test(c) && (out[c] ||= new Set()).add(f);
  for (const [f, src] of Object.entries(sources)) {
    for (const m of src.matchAll(/class(?:Name)?:\s*(['"`])((?:(?!\1)[^\n])*)\1/g)) m[2].replace(/\S*\$\{[^}]*\}\S*/g, ' ').split(/\s+/).forEach(c => add(c, f));
    for (const m of src.matchAll(/class="([^"$]*)"/g)) m[1].split(/\s+/).forEach(c => add(c, f));
    for (const m of src.matchAll(/classList\.(?:add|toggle)\(\s*'([\w-]+)'/g)) add(m[1], f);
  }
  return Object.fromEntries(Object.entries(out).map(([c, fs]) => [c, [...fs]]));
}

// Classes set in JS that no CSS rule mentions and no lookup uses: { class: [files] }.
export function unstyledClasses(css, sources, lookups) {
  const styled = new Set([...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/\.([a-zA-Z][\w-]*)/g)].map(m => m[1]));
  const looked = c => new RegExp(`\\.${c}(?![\\w-])|classList\\.contains\\('${c}'\\)`).test(lookups);
  return Object.fromEntries(Object.entries(classesSetInJs(sources)).filter(([c]) => !styled.has(c) && !looked(c)));
}

// The app's real files: CSS, JS sources, and everything that looks classes up (the JS itself and the browser tests).
export function appFiles() {
  const read = f => readFileSync(f, 'utf8');
  const sources = Object.fromEntries(filesIn(join(ROOT, 'js'), '.js').map(f => [f.slice(ROOT.length), read(f)]));
  const lookups = Object.values(sources).join('\n') + filesIn(join(ROOT, 'tests'), '.py').concat(filesIn(join(ROOT, 'tests'), '.js')).map(read).join('\n');
  return { css: read(join(ROOT, 'css/styles.css')), sources, lookups };
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const clashes = classClashes(readFileSync(new URL('../css/styles.css', import.meta.url), 'utf8'));
  let bad = 0;
  for (const [c, { alone, variantOf }] of Object.entries(clashes)) {
    const ok = ALLOWED[c];
    if (!ok) bad++;
    console.log(`${ok ? 'OK   ' : 'CLASH'} .${c}: styled alone (${alone[0]}) and as a variant of ${variantOf.map(b => `.${b}`).join(', ')}${ok ? ` (${ok})` : ''}`);
  }
  console.log(bad ? `\n${bad} class clash(es): rename the variant class, or add it to ALLOWED in tools/css-check.mjs with the reason.` : 'No class clashes.');
  const { css, sources, lookups } = appFiles();
  let unstyled = 0;
  for (const [c, files] of Object.entries(unstyledClasses(css, sources, lookups))) {
    const ok = UNSTYLED_OK[c];
    if (!ok) unstyled++;
    console.log(`${ok ? 'OK   ' : 'UNUSED'} .${c} is set in ${files.join(', ')} but has no style and no lookup${ok ? ` (${ok})` : ''}`);
  }
  console.log(unstyled ? `${unstyled} unstyled class(es): fix the typo, style it, or remove it.` : 'No unstyled classes.');
  process.exit(bad || unstyled ? 1 : 0);
}
