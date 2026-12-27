import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const workspace = fileURLToPath(new URL('../', import.meta.url))
const image = spawnSync('docker', ['image', 'inspect', 'movie-ticket-local-backend:local'], {
  cwd: workspace,
  stdio: 'ignore',
})
const rebuild = process.argv.includes('--build') || image.status !== 0
const result = spawnSync('docker', ['compose', '-f', 'compose.dev-db.yaml', 'up', rebuild ? '--build' : '--no-build', '-d', '--wait', 'backend'], {
  cwd: workspace,
  stdio: 'inherit',
})

if (result.error) console.error(result.error.message)
if (result.status === 0) console.log(`Backend ready at http://127.0.0.1:${process.env.MOVIE_BACKEND_PORT || '28080'}/api/v1/health`)
process.exitCode = result.status ?? 1
