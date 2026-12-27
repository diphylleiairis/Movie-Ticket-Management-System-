import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SaxesParser } from 'saxes';

export const root = fileURLToPath(new URL('../../../../', import.meta.url));
export const windows = process.platform === 'win32';
export const backend = join(root, 'backend');
export const lab03 = join(root, 'docs/reports/Lab/Lab03-AutomationTest');

if (windows && !process.env.JAVA_HOME) {
  const dir = join(process.env.ProgramFiles || 'C:/Program Files', 'Eclipse Adoptium');
  const jdk = existsSync(dir) && readdirSync(dir).find(name =>
    name.startsWith('jdk-21') && existsSync(join(dir, name, 'bin/javac.exe')));
  if (jdk) process.env.JAVA_HOME = join(dir, jdk);
}

export function maven(args) {
  const wrapper = resolve(backend, windows ? 'mvnw.cmd' : 'mvnw');
  return windows ? ['cmd.exe', '/d', '/v:off', '/c', wrapper, '-B', '-ntp', ...args]
    : ['sh', wrapper, '-B', '-ntp', ...args];
}

export function surefire(dir, include, since) {
  const files = readdirSync(dir).filter(include);
  const cases = [];
  for (const file of files) {
    const path = join(dir, file);
    if (statSync(path).mtimeMs < since) throw new Error('Stale Surefire report: ' + file);
    const parser = new SaxesParser();
    let current;
    parser.on('opentag', ({ name, attributes }) => {
      if (name === 'testcase') {
        current = { suite: file.slice(0, -4), test: attributes.name, status: 'Pass', durationSeconds: attributes.time };
      } else if (current && ['failure', 'error'].includes(name)) current.status = 'Fail';
      else if (current && name === 'skipped') current.status = 'Skipped';
    });
    parser.on('closetag', ({ name }) => {
      if (name === 'testcase') {
        cases.push(current);
        current = undefined;
      }
    });
    parser.write(readFileSync(path, 'utf8')).close();
  }
  return { files, cases };
}
