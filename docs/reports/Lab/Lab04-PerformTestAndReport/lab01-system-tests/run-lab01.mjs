import { createHash, randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { liveResult } from './lab01-live-results.mjs';

const folder = dirname(fileURLToPath(import.meta.url));
const root = resolve(folder, '../../../../..');
const source = resolve(folder, '../../Lab01-WritingBlackBoxTestCase/Movie_Ticket_Lab01_Black_Box_Test_Cases.xls');
const baseline = JSON.parse(readFileSync(join(folder, 'lab01-cases.json'), 'utf8'));
const { automated, sql } = JSON.parse(readFileSync(join(folder, 'lab01-automation.json'), 'utf8'));
const backend = JSON.parse(readFileSync(join(folder, 'lab01-backend.json'), 'utf8'));
const live = JSON.parse(readFileSync(join(folder, 'lab01-live.json'), 'utf8'));
const mapping = { ...automated, ...backend, ...Object.fromEntries(sql.map(id => [id, { level: 'isolated-sql-test-clock' }])) };
if (Object.keys(mapping).length !== Object.keys(automated).length + Object.keys(backend).length + sql.length) {
  throw new Error('Duplicate Lab01 case mapping.');
}
const sha = createHash('sha256').update(readFileSync(source)).digest('hex');
if (sha !== baseline.sourceSha256) console.warn('WARNING: Lab01 workbook SHA-256 differs from lab01-cases.json. Continuing with the JSON export.');
const cases = baseline.cases;
if (cases.length !== 99 || new Set(cases.map(item => item.id)).size !== 99) throw new Error('Expected 99 unique Lab01 IDs.');
if (Object.keys(mapping).some(id => !cases.some(item => item.id === id))) throw new Error('Automation mapping contains an unknown Lab01 ID.');
for (const id of Object.keys(live)) {
  if (!backend[id]) throw new Error('Live Lab01 ID must retain its supporting backend mapping: ' + id);
  mapping[id] = { ...mapping[id], level: 'browser-real-backend', live: live[id] };
}

const args = process.argv.slice(2);
const option = name => {
  const index = args.indexOf(name);
  if (index < 0) return null;
  const value = args[index + 1];
  if (!value || value.startsWith('--')) throw new Error(name + ' requires a value.');
  return value;
};
const caseId = option('--case');
const group = option('--group');
const showId = option('--show');
const allureResults = option('--allure-results');
if ([caseId, group, showId].filter(Boolean).length > 1) throw new Error('Choose one of --case, --group or --show.');
if (showId) {
  const item = cases.find(item => item.id === showId);
  if (!item) throw new Error(`Unknown Lab01 case: ${showId}`);
  console.log(`\n${item.id} — ${item.title}\nGroup: ${item.sheet}\nRequirement: ${item.requirement}\nPreconditions: ${item.preconditions}\nSteps:\n${item.steps}\nExpected:\n${item.expected}\nAutomation: ${mapping[item.id]?.level || 'not yet mapped'}\n`);
  process.exit(0);
}
if (args.includes('--list')) {
  for (const item of cases) console.log(`${item.id}\t${item.title}\t${mapping[item.id]?.level || 'manual procedure / not automated'}`);
  process.exit(0);
}
if (caseId && !cases.some(item => item.id === caseId)) throw new Error(`Unknown Lab01 case: ${caseId}`);
if (group && !cases.some(item => item.group === group)) throw new Error(`Unknown Lab01 group: ${group}`);
const selected = cases.filter(item => (!caseId || item.id === caseId) && (!group || item.group === group));
const runId = new Date().toISOString().replace(/[-:.]/g, '');
const out = join(root, 'artifacts/lab04/evidence/lab01', runId);
mkdirSync(out, { recursive: true });
const commit = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).stdout.trim();
const dirty = !!spawnSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }).stdout.trim();
const rows = [];
const allureStatuses = { Pass: 'passed', Fail: 'failed', Blocked: 'broken', 'Not Run': 'skipped' };
if (allureResults) mkdirSync(allureResults, { recursive: true });
const tests = selected.map(item => automated[item.id]).filter(Boolean);
const backendTests = selected.map(item => backend[item.id]).filter(Boolean);
const sqlIds = selected.map(item => item.id).filter(id => sql.includes(id));
const liveIds = selected.map(item => item.id).filter(id => live[id]);

function runChecks(name, command, commandArgs, env = {}) {
  const result = spawnSync(command, commandArgs, {
    cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, env: { ...process.env, ...env },
  });
  writeFileSync(join(out, name + '.log'), [result.stdout, result.stderr, result.error].filter(Boolean).join('\n'));
  try {
    const data = JSON.parse(readFileSync(join(out, name + '-results.json'), 'utf8'));
    const checks = data.results ?? data;
    if (result.status !== 0 && !checks.some(check => check.status.toLowerCase() === 'fail')) return [];
    return checks;
  } catch { return []; }
}

let backendResults = [];
if (backendTests.length) {
  console.log('Lab01: Maven backend checks');
  writeFileSync(join(out, 'backend-selection.json'), JSON.stringify(backendTests));
  backendResults = runChecks('backend', process.execPath, [join(folder, 'run-backend.mjs'), out]);
}
const sqlResults = sqlIds.length ? runChecks('sql', process.execPath, ['tests/test-data/check-database-alignment.mjs'], {
  LAB01_SQL_IDS: JSON.stringify(sqlIds), LAB01_SQL_REPORT: join(out, 'sql-results.json'),
}) : [];
let liveEntries = [], liveCrashed = false;
let liveBuildReady = false;
try { liveBuildReady = JSON.parse(readFileSync(join(out, 'backend-build.json'), 'utf8')).exitCode === 0; } catch {}
if (liveIds.length && liveBuildReady) {
  console.log('Lab01: complete live browser/API procedures');
  const result = spawnSync(process.execPath, [join(folder, 'run-live.mjs'), out], {
    cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, LAB01_LIVE_IDS: JSON.stringify(liveIds) },
  });
  const output = [result.stdout, result.stderr, result.error].filter(Boolean).join('\n');
  writeFileSync(join(out, 'live.log'), output); process.stdout.write(output);
  try { liveEntries = JSON.parse(readFileSync(join(out, 'live-testcafe.json'), 'utf8')).fixtures.flatMap(f => f.tests); }
  catch { liveEntries = []; }
  liveCrashed = result.status !== 0 && !liveEntries.some(test => test.errs?.length);
}
else if (liveIds.length) {
  liveCrashed = true;
  writeFileSync(join(out, 'live.log'), 'Live checks blocked: backend package did not complete for this run. See backend.log.\n');
}
let entries = [];
let crashed = false;
if (tests.length) {
  const report = join(out, 'testcafe.json');
  const result = spawnSync(process.execPath, ['tests/test-data/run-page-recovery-e2e.mjs'], {
    cwd: root, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
    env: { ...process.env, PAGE_TEST_SUITES: [...new Set(tests.map(test => test.suite))].join(','),
      PAGE_TEST_NAMES: JSON.stringify(tests.map(test => test.testName)), PAGE_TEST_REPORT: report },
  });
  const output = [result.stdout, result.stderr, result.error].filter(Boolean).join('\n');
  writeFileSync(join(out, 'testcafe.log'), output);
  process.stdout.write(output);
  try {
    entries = JSON.parse(readFileSync(report, 'utf8')).fixtures.flatMap(fixture => fixture.tests);
  } catch { entries = []; }
  crashed = result.status !== 0 && !entries.some(entry => entry.errs.length);
}
for (const item of selected) {
  const test = mapping[item.id];
  if (!test) {
    rows.push({ id: item.id, group: item.group, status: 'Not Run', level: 'manual procedure',
      reason: 'Chưa có test tự động đối chiếu đủ bước và expected; dùng --show để chạy thủ công.', evidence: '' });
  } else if (backend[item.id] || sql.includes(item.id)) {
    const isSql = sql.includes(item.id);
    const matching = isSql ? sqlResults.filter(check => check.name === item.id)
      : backendResults.filter(check => check.suite === test.suite && check.name?.split('(')[0] === test.testName);
    const states = matching.map(check => check.status.toLowerCase());
    const checkStatus = states.includes('fail') ? 'Fail'
      : states.length && states.every(state => state === 'pass') ? 'Pass' : 'Blocked';
    const partial = test.level === 'backend-support';
    const name = isSql ? 'sql' : 'backend';
    rows.push({ id: item.id, group: item.group, level: test.level, checkStatus,
      status: live[item.id] ? liveResult(item.id, liveEntries, checkStatus, liveCrashed)
        : partial && checkStatus === 'Pass' ? 'Not Run' : checkStatus,
      durationMs: matching.reduce((sum, check) => sum + Math.round(Number(check.seconds ?? 0) * 1000), 0),
      reason: checkStatus === 'Blocked' ? 'Missing or skipped check. See ' + name + '.log'
        : (live[item.id] ? 'Live procedure plus supporting check. ' : partial ? 'Supporting check only. ' : '') + (test.testName ?? item.id),
      evidence: name + '-results.json; ' + name + '.log' + (live[item.id] ? '; live-testcafe.json; live.log; live-screenshots/' : '') });
  } else {
    const matching = entries.filter(entry => entry.name === test.testName);
    const status = matching?.length === 1
      ? matching[0].skipped ? 'Blocked' : matching[0].errs.length ? 'Fail' : crashed ? 'Blocked' : 'Pass'
      : 'Blocked';
    rows.push({ id: item.id, group: item.group, status, level: test.level,
      reason: status === 'Blocked' ? 'TestCafe did not produce one completed matching test; inspect log.' : '',
      evidence: matching?.length === 1 ? 'testcafe.json; testcafe.log' : 'testcafe.log' });
  }
  if (allureResults) {
    const row = rows.at(-1);
    const uuid = randomUUID();
    const fullName = `Lab01.${item.id}`;
    const result = {
      uuid, fullName, historyId: fullName, name: `${item.id} ${item.title}`,
      status: allureStatuses[row.status], stage: 'finished',
      statusDetails: { message: row.reason || row.status },
      description: [`Lab01 status: ${row.status}`, `Verification level: ${row.level}`, `Evidence: ${out}`].join('\n'),
      labels: [{ name: 'parentSuite', value: 'Lab01 black-box' }, { name: 'suite', value: item.sheet }],
      start: Date.now() - (row.durationMs ?? entries.find(entry => entry.name === test?.testName)?.durationMs ?? 0), stop: Date.now(),
    };
    writeFileSync(join(allureResults, `${uuid}-result.json`), JSON.stringify(result), 'utf8');
  }
}
const csv = value => `"${String(value ?? '').replaceAll('"', '""')}"`;
writeFileSync(join(out, 'results.csv'), ['ID,Group,Status,Level,Reason,Evidence,CheckStatus',
  ...rows.map(row => [row.id, row.group, row.status, row.level, row.reason, row.evidence, row.checkStatus ?? row.status].map(csv).join(','))].join('\n') + '\n');
const checksPassed = rows.filter(row => row.level === 'browser-real-backend' ? row.status === 'Pass' : (row.checkStatus ?? row.status) === 'Pass').length;
const supporting = rows.filter(row => row.level === 'backend-support' && row.checkStatus === 'Pass').length;
console.log('Lab01 IDs with passing checks: ' + checksPassed + '/' + selected.length + ' (supporting only: ' + supporting + ')');
const counts = Object.fromEntries(['Pass', 'Fail', 'Blocked', 'Not Run'].map(status => [status, rows.filter(row => row.status === status).length]));
writeFileSync(join(out, 'run.json'), JSON.stringify({ runId, commit, dirty, workbookSha256: sha, exportSourceSha256: baseline.sourceSha256, workbookInSync: sha === baseline.sourceSha256,
  selected: selected.map(item => item.id), checksPassed, counts, results: rows,
  note: 'Supporting checks do not prove the full procedure. Mock API is not real backend evidence; workbook results are not changed automatically.' }, null, 2) + '\n');
console.log(`Lab01: ${JSON.stringify(counts)}\nEvidence: ${out}`);
if (counts.Fail || counts.Blocked || (args.includes('--strict') && counts['Not Run'])) process.exitCode = 1;
