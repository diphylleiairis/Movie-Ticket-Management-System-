import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline/promises';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const folder = dirname(fileURLToPath(import.meta.url));
const root = resolve(folder, '../../../../..');
const baseline = JSON.parse(readFileSync(join(folder, 'lab01-cases.json'), 'utf8'));
const workbook = resolve(folder, '../../Lab01-WritingBlackBoxTestCase', baseline.source);
const sha = createHash('sha256').update(readFileSync(workbook)).digest('hex');
if (sha !== baseline.sourceSha256) console.warn('WARNING: Lab01 workbook SHA-256 differs from lab01-cases.json. Continuing with the JSON export.');
const id = process.argv[2];
const item = baseline.cases.find(entry => entry.id === id);
if (!item) throw new Error('Pass one Lab01 ID, for example: TC-3.3-05');
if (!process.stdin.isTTY) throw new Error('Manual execution requires an interactive terminal.');

const rl = createInterface({ input: process.stdin, output: process.stdout });
const started = new Date().toISOString();
const observations = [];
const steps = item.steps.split(/\r?\n/).map(step => step.trim()).filter(Boolean);
try {
  console.log(`\n${item.id} — ${item.title}\n${item.sheet}\nRequirement: ${item.requirement}`);
  console.log(`\nPreconditions:\n${item.preconditions}\n\nExpected:\n${item.expected}\n`);
  const setup = (await rl.question('Test environment and data IDs: ')).trim();
  if (!setup) throw new Error('Environment and test data IDs are required.');
  for (const step of steps) {
    console.log(`\n${step}`);
    const observation = (await rl.question('Observed result for this step: ')).trim();
    if (!observation) throw new Error('Record an observation for every step.');
    observations.push({ step, observation });
  }
  console.log(`\nExpected outcome:\n${item.expected}\n`);
  const actual = (await rl.question('Final actual result: ')).trim();
  const status = (await rl.question('Status (Pass, Fail, Blocked): ')).trim();
  if (!actual || !['Pass', 'Fail', 'Blocked'].includes(status)) throw new Error('Actual result and valid status are required.');
  const evidencePath = (await rl.question('Path to screenshot or log (required for Pass/Fail): ')).trim();
  if (status !== 'Blocked' && (!evidencePath || !existsSync(evidencePath))) throw new Error('Pass/Fail requires an existing evidence file.');
  if (evidencePath && !existsSync(evidencePath)) throw new Error('Evidence path does not exist.');
  const runId = new Date().toISOString().replace(/[-:.]/g, '');
  const output = join(root, 'artifacts/lab04/evidence/lab01/manual', runId);
  mkdirSync(output, { recursive: true });
  let copiedEvidence = null;
  if (evidencePath) {
    copiedEvidence = `attachment-${basename(evidencePath)}`;
    copyFileSync(evidencePath, join(output, copiedEvidence));
  }
  const commit = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).stdout.trim();
  const dirty = !!spawnSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }).stdout.trim();
  writeFileSync(join(output, 'result.json'), JSON.stringify({
    id: item.id, title: item.title, requirement: item.requirement, workbookSha256: sha, exportSourceSha256: baseline.sourceSha256, workbookInSync: sha === baseline.sourceSha256,
    gitCommit: commit, worktreeDirty: dirty,
    startedUtc: started, finishedUtc: new Date().toISOString(), environmentAndData: setup,
    preconditions: item.preconditions, expected: item.expected, observations, actual, status,
    evidence: copiedEvidence,
    evidenceSha256: copiedEvidence ? createHash('sha256').update(readFileSync(join(output, copiedEvidence))).digest('hex') : null,
    note: 'Operator-recorded black-box execution; verify the attachment and workbook expected before updating Lab04 results.',
  }, null, 2) + '\n');
  console.log(`Manual evidence: ${output}`);
} finally {
  rl.close();
}
