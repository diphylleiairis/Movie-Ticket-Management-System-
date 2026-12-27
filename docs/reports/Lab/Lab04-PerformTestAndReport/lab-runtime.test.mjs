import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { root, surefire } from './lab-runtime.mjs';

test('Surefire preserves XML names and disambiguates skipped, error and failure', () => {
  const parent = join(root, 'artifacts/lab04/runner-tests');
  mkdirSync(parent, { recursive: true });
  const dir = mkdtempSync(join(parent, 'xml-'));
  writeFileSync(join(dir, 'TEST-demo.xml'), `<testsuite>
    <testcase name="A &amp; B" time="0.02"/>
    <testcase name="C"><failure/></testcase>
    <testcase name="D"><error/></testcase>
    <testcase name="E"><skipped/></testcase>
  </testsuite>`);
  const { cases } = surefire(dir, () => true, 0);
  assert.equal(cases[0].test, 'A & B');
  assert.deepEqual(cases.map(item => item.status), ['Pass', 'Fail', 'Fail', 'Skipped']);
  assert.throws(() => surefire(dir, () => true, Infinity), /Stale Surefire/);
});

test('invalid Lab04 selections fail before launching a phase', () => {
  for (const args of [['--only', 'wrong'], ['--only'], ['--only', 'Unit', '--combined']]) {
    const result = spawnSync(process.execPath, ['run-lab04.mjs', ...args], { cwd: import.meta.dirname, encoding: 'utf8' });
    assert.equal(result.status, 1);
    assert.doesNotMatch(result.stdout, /Running |Evidence: /);
  }
});
