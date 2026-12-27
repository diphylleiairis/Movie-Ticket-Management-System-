import { spawnSync } from 'node:child_process'
import { availableParallelism } from 'node:os'
import { fileURLToPath } from 'node:url'

const backend = fileURLToPath(new URL('../backend/', import.meta.url))
const unitTests = '-Dtest=*Tests,!DemoApplicationTests,!*IntegrationTests,!*PersistenceTests,!G11ArchiveLookupTests'
const mutationThreads = Math.min(availableParallelism(), 4)
const modes = new Map([
  ['unit', [unitTests, 'test']],
  ['reports', ['-Ptest-reports', unitTests, 'clean', 'test', 'jacoco:report', 'allure:report']],
  ['mutation', ['-Pmutation-tests', `-Dthreads=${mutationThreads}`, 'test-compile', 'pitest:mutationCoverage']],
])
const [, , mode, resultsDirectory] = process.argv
const goals = mode === 'combined' && resultsDirectory
  ? ['-Ptest-reports', unitTests, `-Dallure.results.directory=${resultsDirectory}`, 'clean', 'test']
  : modes.get(mode)

if (!goals || process.argv.length !== (mode === 'combined' ? 4 : 3)) {
  console.error('Usage: node scripts/test-backend.mjs <unit|reports|mutation> or combined <allure-results>')
  process.exit(1)
}

const windows = process.platform === 'win32'
const command = windows ? 'cmd.exe' : 'sh'
const wrapperArgs = windows ? ['/d', '/v:off', '/c', 'mvnw.cmd'] : ['./mvnw']
const result = spawnSync(command, [...wrapperArgs, '-B', '-ntp', ...goals], {
  cwd: backend,
  stdio: 'inherit',
})

if (result.error) console.error(result.error.message)
process.exitCode = result.status ?? 1
