import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { backend, lab03, maven, root, surefire, windows } from './lab-runtime.mjs';

const { values } = parseArgs({
  args: process.argv.slice(2).map(arg => arg.replace(/^--?(only|reports|combined)$/i, (_, key) => '--' + key.toLowerCase())),
  options: { only: { type: 'string', default: 'All' }, reports: { type: 'boolean' }, combined: { type: 'boolean' } },
});
const combined = Boolean(values.combined);
const reports = combined || Boolean(values.reports);
const selected = ['All', 'Unit', 'Browser', 'Pages', 'G1', 'Lab01'].find(name => name.toLowerCase() === values.only.toLowerCase());
if (!selected || (combined && selected !== 'All')) throw new Error('Use --only All|Unit|Browser|Pages|G1|Lab01 or --combined');
const enabled = name => selected === 'All' || name === selected;
const startedUtc = new Date().toISOString();
const runId = startedUtc.replace(/[-:.]/g, '');
const evidence = join(root, combined ? 'artifacts/test-reports' : 'artifacts/lab04/evidence', runId);
const file = name => join(evidence, name);
const results = file('allure-results');
const allure = ['-Ptest-reports', '-Dallure.results.directory=' + results];
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const phases = [];
const manifest = {
  runId, startedUtc, gitCommit: git('rev-parse', 'HEAD'), worktreeDirty: Boolean(git('status', '--porcelain')),
  selected, combined, reportsRequested: reports, phases, error: null,
  scope: 'Lab03 unit, TestCafe smoke and mock pages, isolated G1, Lab01 per-ID checks. Supporting checks retain Not Run.',
};
mkdirSync(evidence, { recursive: true });

function phase(name, [command, ...args], cwd = root, env = {}) {
  const start = Date.now();
  console.log('Running ' + name);
  const result = spawnSync(command, args, {
    cwd, env: { ...process.env, ...env }, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, windowsHide: true,
  });
  const output = [result.stdout, result.stderr, result.error].filter(Boolean).join('\n');
  const log = file(name + '.log');
  writeFileSync(log, output);
  process.stdout.write(output);
  const exitCode = result.status ?? 1;
  phases.push({ name, startedUtc: new Date(start).toISOString(), exitCode, log });
  if (exitCode !== 0) throw new Error(name + ' failed, see ' + log);
  return start;
}
function browser(name, script) {
  return phase(name, [process.execPath, 'tests/test-data/' + script], root,
    reports ? { LAB04_TESTCAFE_REPORT: file(name + '.json') } : {});
}
function unit() {
  const start = phase('unit', maven(['-q', 'test', ...(reports ? allure : [])]), lab03);
  const { files, cases } = surefire(join(root, 'artifacts/lab03-maven/surefire-reports'),
    name => /^TEST-.*Lab03.*Tests\.xml$/.test(name), start);
  const columns = ['suite', 'test', 'status', 'durationSeconds'];
  const csv = row => row.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',');
  writeFileSync(file('unit-results.csv'), [columns, ...cases.map(item => columns.map(key => item[key]))].map(csv).join('\n') + '\n');
  if (files.length !== 6 || cases.length !== 58 || cases.some(item => item.status !== 'Pass')) {
    throw new Error('Expected six fresh Lab03 reports with 58 passing tests');
  }
}
function run() {
  if (combined) {
    phase('backend-tests', [process.execPath, 'scripts/test-backend.mjs', 'combined', results]);
    const npm = windows ? ['cmd.exe', '/d', '/v:off', '/c', 'npm.cmd'] : ['npm'];
    phase('frontend-tests', [...npm, 'run', 'test', '--workspace', 'frontend', '--', '--reporter=default',
      '--reporter=json', '--outputFile=' + file('frontend-tests.json')]);
  }
  if (enabled('Unit')) unit();
  if (enabled('Browser')) browser('browser-smoke', 'check-testcafe-browser.mjs');
  if (enabled('Pages')) {
    const report = file('pages-testcafe.json');
    phase('pages-mock-api', [process.execPath, 'tests/test-data/run-page-recovery-e2e.mjs'], root, {
      PAGE_TEST_SUITES: 'page-recovery,booking-layout', PAGE_TEST_REPORT: report, PAGE_TEST_NAME: '', PAGE_TEST_NAMES: '',
    });
    const pages = JSON.parse(readFileSync(report, 'utf8'));
    if (!(pages.total > 0 && pages.passed === pages.total && pages.skipped === 0)) throw new Error('Incomplete Pages report');
  }
  if (enabled('G1')) {
    phase('backend-package', maven(['-q', '-DskipTests', 'package']), backend);
    const start = browser('g1-real-backend', 'run-g1-settings-e2e.mjs');
    const screenshot = join(root, 'artifacts/g1-settings-e2e/admin-settings-real-backend.png');
    if (statSync(screenshot).mtimeMs < start) throw new Error('Stale G1 screenshot');
    copyFileSync(screenshot, file('g1-real-backend.png'));
  }
  if (enabled('Lab01')) {
    phase('lab01-system', [process.execPath, join(import.meta.dirname, 'lab01-system-tests/run-lab01.mjs'),
      ...(reports ? ['--allure-results', results] : [])]);
  }
  if (reports && enabled('Unit')) {
    phase('pit-mutation', maven(['-Pmutation-tests', '-Dlab.pit.report.directory=' + file('pit-reports'),
      'test-compile', 'pitest:mutationCoverage']), lab03);
  }
}
function exportReports() {
  for (const [name, title] of [
    ['browser-smoke', 'Lab04 Browser smoke'], ['pages-testcafe', 'Lab04 Pages (mock API)'],
    ['g1-real-backend', 'Lab04 G1 (isolated PostgreSQL)'], ['frontend-tests', 'Frontend Vitest'],
  ]) {
    const source = file(name + '.json');
    if (existsSync(source)) phase('export-' + name, [process.execPath, 'tests/test-data/export-allure-results.mjs',
      name === 'frontend-tests' ? 'vitest' : 'testcafe', source, results, title]);
  }
  if (existsSync(results)) phase('allure-report', maven([...allure,
    '-Dlab.allure.report.directory=' + file('allure-report'), 'allure:report']), lab03);
}
for (const action of reports ? [run, exportReports] : [run]) {
  try { action(); }
  catch (error) {
    console.error(error.message);
    manifest.error = [manifest.error, error.message].filter(Boolean).join(' | ');
    process.exitCode = 1;
  }
}
manifest.finishedUtc = new Date().toISOString();
writeFileSync(file('run.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log('Evidence: ' + evidence);
