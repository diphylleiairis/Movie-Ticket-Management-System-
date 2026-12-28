import { spawnSync } from 'node:child_process';
import { lab03, maven } from '../Lab04-PerformTestAndReport/lab-runtime.mjs';

const modes = new Map([
  ['test', ['-DfailIfNoTests=true', 'test']],
  ['reports', ['-Ptest-reports', 'clean', 'test', 'allure:report']],
  ['serve', ['-Ptest-reports', 'allure:serve']],
  ['mutation', ['-Pmutation-tests', 'test-compile', 'pitest:mutationCoverage']],
]);
const mode = process.argv[2] ?? 'test';
const selector = process.argv[3];
const goals = modes.get(mode);
if (!goals || process.argv.length > (mode === 'test' ? 4 : 3)) {
  throw new Error('Use test [ClassName[#methodName]], reports, serve or mutation');
}
if (selector !== undefined) {
  if (!/^[A-Za-z_]\w*(?:#[A-Za-z_]\w*)?$/.test(selector)) {
    throw new Error('Use ClassName or ClassName#methodName as the test selector');
  }
  goals.unshift('-Dtest=' + selector);
}
const [command, ...args] = maven(goals);
const result = spawnSync(command, args, { cwd: lab03, stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
