import test from 'node:test';
import assert from 'node:assert/strict';
import { shake } from '../js/ui.js';
test('a repeated shake gets its own complete timer', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const classes = new Set();
  let restarts = 0;
  const element = { get offsetWidth() { restarts++; return 10; }, classList: { add: x => classes.add(x), remove: x => classes.delete(x) } };
  shake(element);
  t.mock.timers.tick(300);
  shake(element);
  t.mock.timers.tick(100);
  assert.ok(classes.has('shake'));
  t.mock.timers.tick(300);
  assert.ok(!classes.has('shake'));
  assert.equal(restarts, 2);
});
