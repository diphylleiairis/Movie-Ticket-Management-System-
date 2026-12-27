import { spawnSync } from 'node:child_process';
import { lab03, maven } from '../Lab04-PerformTestAndReport/lab-runtime.mjs';

const modes = new Map([
  ['test', ['-q', 'test']],
  ['reports', ['-Ptest-reports', 'clean', 'test', 'allure:report']],
  ['serve', ['-Ptest-reports', 'allure:serve']],
  ['mutation', ['-Pmutation-tests', 'test-compile', 'pitest:mutationCoverage']],
]);
const goals = modes.get(process.argv[2] ?? 'test');
if (!goals || process.argv.length > 3) throw new Error('Use test, reports, serve or mutation');
const [command, ...args] = maven(goals);
const result = spawnSync(command, args, { cwd: lab03, stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
