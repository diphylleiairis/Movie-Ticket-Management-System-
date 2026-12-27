import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { backend, lab03, root } from '../docs/reports/Lab/Lab04-PerformTestAndReport/lab-runtime.mjs';
import { selectJava } from './run-junit-selection.mjs';

test('relocated Lab03 classes use the Lab03 Maven project', () => {
  const file = join(lab03, 'src/booking/Lab03BookingSettingsTests.java');
  assert.deepEqual(selectJava(file), { cwd: lab03, selector: 'Lab03BookingSettingsTests' });
});

test('selected Lab03 methods resolve beside the relocated source', () => {
  const file = join(lab03, 'src/booking/Lab03BookingSettingsTests.java');
  const declaration = readFileSync(file, 'utf8').split(/\r?\n/).find(line => line.includes('@Test void'));
  const method = declaration.match(/void\s+(\w+)/)[1];
  assert.deepEqual(selectJava(join(lab03, 'src/booking/tempCodeRunnerFile.java'), declaration.trim()),
    { cwd: lab03, selector: `Lab03BookingSettingsTests#${method}` });
});

test('backend classes retain their Maven project', () => {
  const file = join(backend, 'src/test/java/com/se113/movie_ticket_ms/modules/booking/Lab03BookingSettingsTests.java');
  assert.deepEqual(selectJava(file), { cwd: backend, selector: 'Lab03BookingSettingsTests' });
});

test('files outside test source roots are rejected', () => {
  assert.throws(() => selectJava(join(root, 'scripts/OtherTests.java')), /Chỉ hỗ trợ/);
});
