import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
test('Chicago evening stays on its local report day', () => {
  const child = spawnSync(process.execPath, ['--input-type=module', '-e', "import { dayKey } from './js/shared/util.js'; console.log(dayKey(new Date('2026-07-02T02:00:00Z')));"], { encoding: 'utf8', env: { ...process.env, TZ: 'America/Chicago' } });
  assert.equal(child.status, 0, child.stderr);
  assert.equal(child.stdout.trim(), '2026-07-01');
});
