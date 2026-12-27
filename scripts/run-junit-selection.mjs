import { readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { backend, lab03, maven, root, surefire } from '../docs/reports/Lab/Lab04-PerformTestAndReport/lab-runtime.mjs';

const read = file => readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
const isTest = file => /^[A-Za-z_]\w*Tests?\.java$/.test(file);

export function selectJava(input, snippet) {
  const cwd = [[backend, 'src/test/java'], [lab03, 'src']].find(([dir, source]) =>
    relative(join(dir, source), input).split(sep)[0] !== '..')?.[0];
  if (!cwd) throw new Error('Chỉ hỗ trợ test trong backend/src/test/java hoặc Lab03/src.');
  if (isTest(basename(input))) return { cwd, selector: basename(input, '.java') };

  const text = (snippet ?? read(input)).trim();
  const files = readdirSync(dirname(input)).filter(isTest).filter(file =>
    read(join(dirname(input), file)).includes(text));
  if (!text || files.length !== 1) throw new Error('Lưu file rồi chọn trọn method JUnit, gồm cả tên method.');
  const methods = [...text.matchAll(/\bvoid\s+([A-Za-z_]\w*)\s*\(/g)].map(match => match[1]);
  if (!methods.length) throw new Error('Chọn từ @Test đến dấu } cuối method.');
  const suite = basename(files[0], '.java');
  return { cwd, selector: suite + '#' + methods.join('+') };
}

function run() {
  const { cwd, selector } = selectJava(resolve(process.argv[2]));
  console.log('JUnit: ' + selector);
  const [command, ...args] = maven(['-Dtest=' + selector, 'test']);
  const start = Date.now();
  const result = spawnSync(command, args, { cwd, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    process.exitCode = result.status ?? 1;
    return;
  }
  const suite = selector.split('#')[0];
  const reports = cwd === backend ? join(backend, 'target') : join(root, 'artifacts/lab03-maven');
  const { cases } = surefire(join(reports, 'surefire-reports'),
    file => file.startsWith('TEST-') && file.endsWith('.' + suite + '.xml'), start);
  if (!cases.some(item => item.status !== 'Skipped')) {
    throw new Error('Không có ca nào được thực thi. Kiểm tra điều kiện JUnit và cấu hình database test.');
  }
}

if (process.argv[1] && relative(process.argv[1], fileURLToPath(import.meta.url)) === '') {
  try { run(); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
