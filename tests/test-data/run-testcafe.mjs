import { prepareTestCafeRuntime, takeBrowserOverride } from './testcafe-runtime.mjs';

const browser = takeBrowserOverride();
if (browser) process.argv.splice(2, 0, browser);
await prepareTestCafeRuntime();
// Preserve TestCafe's CLI arguments and exit handling.
await import('testcafe/bin/testcafe.js');
