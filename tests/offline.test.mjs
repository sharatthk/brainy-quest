import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const lists = vm.runInNewContext(`${readFileSync(new URL('sw.js', root), 'utf8')}\n({ FILES: [...FILES], LATER: [...LATER] })`, { self: { addEventListener() {} } });
const FILES = [...lists.FILES], LATER = [...lists.LATER];

const walk = dir => readdirSync(new URL(`${dir}/`, root), { withFileTypes: true }).filter(f => !f.name.startsWith('.'))
  .flatMap(f => (f.isDirectory() ? walk(`${dir}/${f.name}`) : [`${dir}/${f.name}`]));

test('sw.js saves every app file for offline use', () => {
  const missing = ['css', 'icons', 'js'].flatMap(walk).filter(f => !FILES.includes(f) && !LATER.includes(f));
  assert.deepEqual(missing, [], 'add these files to FILES in sw.js');
});

test('sw.js lists only files that exist: one missing file would stop it from installing', () => {
  const gone = [...FILES, ...LATER].filter(f => f !== './' && !existsSync(new URL(f, root)));
  assert.deepEqual(gone, [], 'remove these files from sw.js');
  assert.equal(new Set([...FILES, ...LATER]).size, FILES.length + LATER.length, 'no file is listed twice');
});

test('files left for later are only loaded with import(), so the app starts without them', () => {
  for (const f of ['css', 'icons', 'js'].flatMap(walk).filter(x => x.endsWith('.js'))) {
    const code = readFileSync(new URL(f, root), 'utf8');
    for (const l of LATER) assert.ok(!new RegExp(`from '[^']*/${l.split('/').pop()}'`).test(code), `${f} needs ${l} at the start`);
  }
});
