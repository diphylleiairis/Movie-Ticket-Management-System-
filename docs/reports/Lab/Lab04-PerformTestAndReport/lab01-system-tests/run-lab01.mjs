import { createHash, randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const folder = dirname(fileURLToPath(import.meta.url));
const root = resolve(folder, '../../../../..');
const source = resolve(folder, '../../Lab01-WritingBlackBoxTestCase/Movie_Ticket_Lab01_Black_Box_Test_Cases.xls');
const baseline = JSON.parse(readFileSync(join(folder, 'lab01-cases.json'), 'utf8'));
const mapping = JSON.parse(readFileSync(join(folder, 'lab01-automation.json'), 'utf8')).automated;
const sha = createHash('sha256').update(readFileSync(source)).digest('hex');
if (sha !== baseline.sourceSha256) throw new Error('Lab01 workbook changed; run sync-lab01-cases.py and review the mapping.');
const cases = baseline.cases;
if (cases.length !== 99 || new Set(cases.map(item => item.id)).size !== 99) throw new Error('Expected 99 unique Lab01 IDs.');
if (Object.keys(mapping).some(id => !cases.some(item => item.id === id))) throw new Error('Automation mapping contains an unknown Lab01 ID.');

const args = process.argv.slice(2);
const option = name => {
  const index = args.indexOf(name);
  return index < 0 ? null : args[index + 1];
};
const caseId = option('--case');
const group = option('--group');
const showId = option('--show');
const allureResults = option('--allure-results');
if (args.includes('--allure-results') && (!allureResults || allureResults.startsWith('--'))) {
  throw new Error('--allure-results requires an output directory.');
}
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
const runId = new Date().toISOString().replace(/[-:.]/g, '').replace('T', 'T');
const out = join(root, 'artifacts/lab04/evidence/lab01', runId);
mkdirSync(out, { recursive: true });
const commit = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).stdout.trim();
const dirty = !!spawnSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }).stdout.trim();
const rows = [];
const allureStatuses = { Pass: 'passed', Fail: 'failed', Blocked: 'broken', 'Not Run': 'skipped' };
if (allureResults) mkdirSync(allureResults, { recursive: true });
for (const item of selected) {
  const start = Date.now();
  const test = mapping[item.id];
  if (!test) {
    rows.push({ id: item.id, group: item.group, status: 'Not Run', level: 'manual procedure',
      reason: 'Chưa có test tự động đối chiếu đủ bước và expected; dùng --show để chạy thủ công.', evidence: '' });
  } else {
    const report = join(out, `${item.id}-testcafe.json`);
    const log = join(out, `${item.id}.log`);
    const result = spawnSync(process.execPath, ['tests/test-data/run-page-recovery-e2e.mjs'], {
      cwd: root, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
      env: { ...process.env, PAGE_TEST_SUITES: test.suite, PAGE_TEST_NAME: test.testName, PAGE_TEST_REPORT: report },
    });
    const output = `${result.stdout || ''}${result.stderr || ''}`;
    writeFileSync(log, output, 'utf8');
    process.stdout.write(output);
    let matching;
    try {
      const json = JSON.parse(readFileSync(report, 'utf8'));
      matching = json.fixtures.flatMap(fixture => fixture.tests).filter(entry => entry.name === test.testName);
    } catch { matching = null; }
    const status = matching?.length === 1
      ? matching[0].skipped ? 'Blocked' : matching[0].errs.length ? 'Fail' : 'Pass'
      : 'Blocked';
    rows.push({ id: item.id, group: item.group, status, level: test.level,
      reason: status === 'Blocked' ? 'TestCafe did not produce one completed matching test; inspect log.' : '',
      evidence: matching?.length === 1 ? `${item.id}-testcafe.json; ${item.id}.log` : `${item.id}.log` });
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
      start, stop: Date.now(),
    };
    writeFileSync(join(allureResults, `${uuid}-result.json`), JSON.stringify(result), 'utf8');
  }
}
const csv = value => `"${String(value ?? '').replaceAll('"', '""')}"`;
writeFileSync(join(out, 'results.csv'), ['ID,Group,Status,Level,Reason,Evidence',
  ...rows.map(row => [row.id, row.group, row.status, row.level, row.reason, row.evidence].map(csv).join(','))].join('\n') + '\n');
const counts = Object.fromEntries(['Pass', 'Fail', 'Blocked', 'Not Run'].map(status => [status, rows.filter(row => row.status === status).length]));
writeFileSync(join(out, 'run.json'), JSON.stringify({ runId, commit, dirty, workbookSha256: sha,
  selected: selected.map(item => item.id), counts, results: rows,
  note: 'Only the selected Lab01 procedure is claimed. Mock API is not real backend evidence; workbook results are not changed automatically.' }, null, 2) + '\n');
console.log(`Lab01: ${JSON.stringify(counts)}\nEvidence: ${out}`);
if (counts.Fail || counts.Blocked || (args.includes('--strict') && counts['Not Run'])) process.exitCode = 1;
