import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { select } from './run-testcafe-selection.mjs';

const file = name => resolve(import.meta.dirname, '../tests/e2e/testcafe', name);
const snippet = text => select(file('tempCodeRunnerFile.js'), text);

test('selects the exact account test and preserves hooks', () => {
  const name = 'User icon opens profile; edits save and verified email stays read-only';
  const result = snippet("test('" + name + "', async t => {");
  assert.equal(result.suite, 'account');
  assert.match(name, new RegExp(result.filter));
  assert.doesNotMatch(name + ' extra', new RegExp(result.filter));
  const hooked = snippet("test.requestHooks(anonymous)('Opening account without a session returns to sign-in', async t => {");
  assert.match('Opening account without a session returns to sign-in', new RegExp(hooked.filter));
});

test('identifies parameterized tests without selecting unrelated cases', () => {
  const result = snippet('test.requestHooks(session(), extras, api, writes)(id, async t => {');
  assert.equal(result.suite, 'admin-settings');
  assert.match('TC-3.12-02', new RegExp(result.filter));
  assert.match('TC-3.12-03', new RegExp(result.filter));
  assert.doesNotMatch('TC-3.12-01', new RegExp(result.filter));
});

test('whole file uses its own runner and ambiguous selections fail closed', () => {
  assert.deepEqual(select(file('account.test.js')), { suite: 'account', runner: 'run-page-recovery-e2e', filter: undefined });
  assert.equal(select(file('g5-live.test.js')).runner, 'run-g5-e2e');
  assert.throws(() => snippet('async t => {'));
  assert.throws(() => snippet('unknown test'));
  assert.throws(() => snippet('  '));
});
