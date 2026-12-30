import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
test('calendar arithmetic preserves review time through spring and autumn DST', () => {
  const program = `import assert from 'node:assert/strict';
    import { addDays, calendarDaysBetween, dayKey } from './js/shared/util.js';
    import { newCard, grade } from './js/shared/mastery.js';
    for (const date of [new Date(2026, 2, 7, 12), new Date(2026, 9, 31, 12)]) {
      const next = addDays(date, 1);
      assert.equal(next.getHours(), 12);
      assert.equal(calendarDaysBetween(date, next), 1);
      assert.equal(dayKey(addDays(next, -1)), dayKey(date));
      const card = grade(newCard(), true, { now: +date });
      assert.equal(card.due, +next);
    }`;
  const child = spawnSync(process.execPath, ['--input-type=module', '-e', program], { encoding: 'utf8', env: { ...process.env, TZ: 'America/Chicago' } });
  assert.equal(child.status, 0, child.stderr);
});
