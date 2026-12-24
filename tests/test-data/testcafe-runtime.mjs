import { mkdir, mkdtemp } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

let preparation;

const selection = process.env.TESTCAFE_SELECTION && new RegExp(process.env.TESTCAFE_SELECTION);
export function selectedTest(name) {
  return !selection || selection.test(name);
}

export function takeBrowserOverride() {
  const index = process.argv.indexOf('--browser', 2);
  if (index === -1) return undefined;

  const value = process.argv[index + 1];
  if (value !== 'true' && value !== 'false') {
    throw new Error('Use --browser true to show Chrome or --browser false to run headless.');
  }
  process.argv.splice(index, 2);
  return value === 'true' ? 'chrome' : 'chrome:headless';
}

// Call before importing TestCafe: it captures os.tmpdir() during module loading.
export function prepareTestCafeRuntime() {
  preparation ??= (async () => {
    const root = fileURLToPath(new URL('../../artifacts/testcafe-runtime/', import.meta.url));
    await mkdir(root, { recursive: true });
    const directory = await mkdtemp(join(root, 'run-'));
    // TestCafe reuses unlocked profile directories. A Chrome process left by an
    // interrupted run can still own that profile and swallow a later launch.
    // Give each invocation its own root without touching other browser processes.
    process.env.TEMP = directory;
    process.env.TMP = directory;
    process.env.TMPDIR = directory;
    return directory;
  })();
  return preparation;
}
