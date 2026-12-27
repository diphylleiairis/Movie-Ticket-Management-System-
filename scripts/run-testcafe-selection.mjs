import { parse } from '@babel/parser';
import { readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const folder = join(root, 'tests', 'e2e', 'testcafe');
const live = new Map([
  ['identity', 'run-identity-e2e'],
  ['admin-settings-live', 'run-g1-settings-e2e'],
  ...[3, 4, 5, 6].map(n => ['g' + n + '-live', 'run-g' + n + '-e2e']),
]);
const read = file => readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
const escape = text => text.replace(/[.*+?^$()|[\]\\]/g, '\\$&');

// Match literal names exactly. A selected loop declaration runs its parameter variants.
function pattern(node) {
  if (node.type === 'StringLiteral') return escape(node.value);
  if (node.type === 'TemplateLiteral') return node.quasis.map(q => escape(q.value.cooked)).join('.*');
  if (node.type === 'BinaryExpression' && node.operator === '+') return pattern(node.left) + pattern(node.right);
  return '.*';
}

function declarations(source) {
  const tests = [];
  function visit(node, loop) {
    if (node.type === 'ForOfStatement') return visit(node.body, node);
    if (node.type === 'BlockStatement') return node.body.forEach(child => visit(child, loop));
    const call = node.expression;
    if (node.type !== 'ExpressionStatement' || call.type !== 'CallExpression') return;
    if (!/^test\s*[.(]/.test(source.slice(call.start, call.end))) return;
    const name = call.arguments[0];
    let match = pattern(name);
    if (match === '.*' && loop && name.name === 'id') {
      const ids = source.slice(loop.right.start, loop.right.end).match(/TC-[\d.]+-\d+/g);
      if (ids) match = '(?:' + ids.map(escape).join('|') + ')';
    }
    tests.push({ start: node.start, end: node.end, match });
  }
  parse(source, { sourceType: 'module' }).program.body.forEach(node => visit(node));
  return tests;
}

export function select(input, snippet) {
  const dir = dirname(input);
  const smoke = join(root, 'tests', 'e2e', 'browser-startup');
  if (![folder, smoke].some(path => relative(path, dir) === '')) {
    throw new Error('Run Code chỉ hỗ trợ các file TestCafe trong tests/e2e.');
  }
  let file = basename(input);
  let filter;
  if (!file.endsWith('.test.js')) {
    const selection = (snippet ?? read(input)).trim();
    if (!selection) throw new Error('Hãy chọn một khối test(...).');
    const matches = [];
    for (const candidate of readdirSync(dir).filter(f => f.endsWith('.test.js'))) {
      const source = read(join(dir, candidate));
      const start = source.indexOf(selection);
      if (start < 0) continue;
      if (source.indexOf(selection, start + 1) >= 0) throw new Error('Đoạn chọn bị trùng. Hãy chọn cả khối test.');
      const end = start + selection.length;
      const tests = declarations(source).filter(t => t.start < end && t.end > start);
      if (tests.length) matches.push({ candidate, tests });
    }
    if (matches.length !== 1) throw new Error('Hãy lưu file và chọn một khối test có tên duy nhất.');
    file = matches[0].candidate;
    const patterns = matches[0].tests.map(t => t.match);
    if (patterns.includes('.*')) throw new Error('Không xác định được tên test động.');
    filter = '^(?:' + patterns.join('|') + ')$';
  }
  const suite = basename(file, '.test.js');
  const runner = suite === 'connection' ? 'check-testcafe-browser' : live.get(suite) || 'run-page-recovery-e2e';
  return { suite, runner, filter };
}

if (process.argv[1] && relative(process.argv[1], fileURLToPath(import.meta.url)) === '') {
  const { suite, runner, filter } = select(resolve(process.argv[2]));
  console.log('TestCafe:', suite, filter || '(toàn bộ file)');
  process.chdir(root);
  for (const key of ['PAGE_TEST_NAMES', 'PAGE_TEST_NAME', 'PAGE_TEST_REPORT', 'LAB04_TESTCAFE_REPORT']) delete process.env[key];
  process.env.PAGE_TEST_SUITES = suite;
  process.env.TESTCAFE_SELECTION = filter || '';
  await import('../tests/test-data/' + runner + '.mjs');
}
