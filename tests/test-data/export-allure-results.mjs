import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

const [, , format, source, output, suite] = process.argv;
if (!['testcafe', 'vitest'].includes(format) || !source || !output || !suite) {
  throw new Error('Usage: export-allure-results.mjs <testcafe|vitest> <report.json> <allure-results> <suite>');
}

const report = JSON.parse(readFileSync(source, 'utf8'));
const vitestStatuses = { passed: 'passed', failed: 'failed', pending: 'skipped', skipped: 'skipped', todo: 'skipped' };
const cases = format === 'testcafe'
  ? report.fixtures.flatMap(fixture => fixture.tests.map(test => ({
    group: fixture.name,
    path: fixture.path,
    name: test.name,
    status: test.skipped ? 'skipped' : test.errs.length ? 'failed' : 'passed',
    messages: test.errs,
  })))
  : report.testResults.flatMap(file => file.assertionResults.map(test => ({
    group: basename(file.name),
    path: file.name,
    name: test.fullName.trim(),
    status: vitestStatuses[test.status],
    messages: test.failureMessages,
  })));

const expected = format === 'testcafe'
  ? report.passed + report.skipped + cases.filter(test => test.status === 'failed').length
  : report.numTotalTests;
if (cases.length === 0 || cases.length !== expected || cases.some(test => !test.status)) {
  throw new Error(`Incomplete ${format} report: ${source}`);
}

mkdirSync(output, { recursive: true });
for (const test of cases) {
  const uuid = randomUUID();
  const fullName = `${suite}/${test.path}/${test.name}`;
  const result = {
    uuid,
    historyId: fullName,
    fullName,
    name: test.name,
    status: test.status,
    stage: 'finished',
    statusDetails: { message: test.messages.join('\n') },
    labels: [{ name: 'parentSuite', value: suite }, { name: 'suite', value: test.group }],
  };
  writeFileSync(join(output, `${uuid}-result.json`), JSON.stringify(result), 'utf8');
}
