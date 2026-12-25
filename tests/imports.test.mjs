import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

// The first import loop in { file: [files it imports] }, as a path that ends where it began, or null.
function findLoop(graph) {
  const done = new Set();
  const visit = (f, path) => {
    if (path.includes(f)) return [...path.slice(path.indexOf(f)), f];
    if (done.has(f)) return null;
    for (const g of graph[f] || []) {
      const loop = visit(g, [...path, f]);
      if (loop) return loop;
    }
    done.add(f);
    return null;
  };
  for (const f of Object.keys(graph)) {
    const loop = visit(f, []);
    if (loop) return loop;
  }
  return null;
}

test('no two app files import each other, directly or through other files', () => {
  const files = readdirSync(join(root, 'js'), { recursive: true }).filter(f => f.endsWith('.js')).map(f => join('js', f));
  const graph = Object.fromEntries(files.map(f => [f,
    [...readFileSync(join(root, f), 'utf8').matchAll(/^\s*(?:import|export)\b[^;]*?from\s*'(\.[^']+)'/gm)].map(m => normalize(join(dirname(f), m[1])))]));
  assert.ok(Object.values(graph).flat().length > 100, 'the imports were found');
  assert.equal(findLoop(graph)?.join(' -> ') ?? null, null);
});

test('the loop check finds a loop through a third file', () => {
  assert.deepEqual(findLoop({ a: ['b'], b: ['c'], c: ['a'] }), ['a', 'b', 'c', 'a']);
  assert.equal(findLoop({ a: ['b', 'c'], b: ['c'], c: [] }), null);
});
