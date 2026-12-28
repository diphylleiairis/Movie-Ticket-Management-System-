import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { backend, maven, surefire } from '../lab-runtime.mjs';

const out = process.argv[2];
const checks = JSON.parse(readFileSync(join(out, 'backend-selection.json'), 'utf8'));
const groups = new Map();
for (const { suite, testName } of checks) {
  if (!/^[A-Za-z0-9]+Tests$/.test(suite) || !/^\w+$/.test(testName)) throw new Error('Invalid Lab01 selector');
  if (!groups.has(suite)) groups.set(suite, new Set());
  groups.get(suite).add(testName);
}
if (!groups.size) throw new Error('Empty Lab01 selection');

const env = {
  ...process.env,
  JAVA_TOOL_OPTIONS: (process.env.JAVA_TOOL_OPTIONS || '') + ' -Duser.timezone=Asia/Ho_Chi_Minh',
  TEST_DB_URL: 'jdbc:postgresql://127.0.0.1:15432/identity_tests',
  TEST_DB_USER: 'identity_tests', TEST_DB_PASSWORD: 'identity_tests_local_only',
  G2_TEST_DB_URL: 'jdbc:postgresql://127.0.0.1:15432/g2_tests',
  G3_TEST_DB_URL: 'jdbc:postgresql://127.0.0.1:15433/g3_tests',
  G4_TEST_DB_URL: 'jdbc:postgresql://127.0.0.1:15433/g4_tests',
  G5_TEST_DB_URL: 'jdbc:postgresql://127.0.0.1:15433/lab01_g5_tests',
  G6_TEST_DB_URL: 'jdbc:postgresql://127.0.0.1:15433/g6_tests',
};
if (groups.has('G5IntegrationTests')) {
  const docker = (...args) => execFileSync('docker', ['exec', 'movie-ticket-g1-tests', ...args], { encoding: 'utf8' });
  if (!docker('psql', '-U', 'g1_tests', '-d', 'g1_tests', '-Atc',
    "select 1 from pg_database where datname='lab01_g5_tests'").trim()) {
    docker('createdb', '-U', 'g1_tests', 'lab01_g5_tests');
  }
}
const selectors = [...groups].map(([suite, methods]) => suite + '#' + [...methods].join('+'));
// Package the same checked sources used by the live browser run; never reuse a stale JAR.
const [command, ...args] = maven(['-Dtest=' + selectors.join(','), 'package']);
const start = Date.now();
const result = spawnSync(command, args, { cwd: backend, env, stdio: 'inherit' });
if (result.error) throw result.error;
const { cases } = surefire(join(backend, 'target/surefire-reports'),
  file => file.startsWith('TEST-') && file.endsWith('.xml') && groups.has(file.split('.').at(-2)), start);
const rows = cases.map(item => ({
  suite: item.suite.split('.').at(-1), name: item.test, seconds: item.durationSeconds,
  status: item.status === 'Skipped' ? 'Blocked' : item.status,
}));
writeFileSync(join(out, 'backend-results.json'), JSON.stringify(rows, null, 2));
writeFileSync(join(out, 'backend-build.json'), JSON.stringify({ exitCode: result.status ?? 1 }));
process.exitCode = result.status ?? 1;
