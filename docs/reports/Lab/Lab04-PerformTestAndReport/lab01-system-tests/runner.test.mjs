import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { liveResult } from './lab01-live-results.mjs';

const cwd = fileURLToPath(new URL('.', import.meta.url));
const read = name => readFileSync(new URL(name, import.meta.url));
const baseline = JSON.parse(read('lab01-cases.json'));
const workbook = read('../../Lab01-WritingBlackBoxTestCase/' + baseline.source);
const mismatch = createHash('sha256').update(workbook).digest('hex') !== baseline.sourceSha256;
const run = (...args) => spawnSync(process.execPath, args, { cwd, encoding: 'utf8' });

test('list preserves all Lab01 IDs and warns only on workbook drift', () => {
  const result = run('run-lab01.mjs', '--list');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr.includes('SHA-256 differs'), mismatch);
  const lines = result.stdout.trim().split(/\r?\n/);
  assert.equal(lines.length, 99);
  assert.deepEqual(lines.map(line => line.split('\t')[0]), baseline.cases.map(item => item.id));
  assert.doesNotMatch(result.stdout, /not automated/);
});

test('manual runner reaches the interactive prompt guard even on workbook drift', () => {
  const result = run('run-lab01-manual.mjs', 'TC-3.1-01');
  assert.equal(result.stderr.includes('SHA-256 differs'), mismatch);
  assert.match(result.stderr, /Manual execution requires an interactive terminal/);
});

test('missing or invalid filters cannot launch the full suite', () => {
  for (const args of [['--case'], ['--group', '--strict'], ['--case', 'unknown']]) {
    const result = run('run-lab01.mjs', ...args);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /requires a value|Unknown Lab01 case/);
  }
});

test('live procedures never pass on backend success alone or incomplete browser evidence', () => {
  const id = 'TC-3.1-01', pass = { name: id, errs: [], skipped: false };
  assert.equal(liveResult(id, [], 'Pass'), 'Blocked');
  assert.equal(liveResult(id, [pass, pass], 'Pass'), 'Blocked');
  assert.equal(liveResult(id, [{ ...pass, skipped: true }], 'Pass'), 'Blocked');
  assert.equal(liveResult(id, [pass], 'Blocked'), 'Blocked');
  assert.equal(liveResult(id, [pass], 'Pass', true), 'Blocked');
  assert.equal(liveResult(id, [pass], 'Fail'), 'Fail');
  assert.equal(liveResult(id, [{ ...pass, errs: [{}] }], 'Pass'), 'Fail');
  assert.equal(liveResult(id, [pass], 'Pass'), 'Pass');
});
