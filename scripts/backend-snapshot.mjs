import { spawnSync } from 'node:child_process';
import { mkdir, readdir, rename } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const workspace = fileURLToPath(new URL('../', import.meta.url));
const snapshots = join(workspace, 'artifacts', 'backend-snapshots');
const compose = ['compose', '-f', 'compose.dev-db.yaml', '-p', 'movie-ticket-dev-db'];
const localImage = 'movie-ticket-local-backend:local';
const snapshotIdPattern = /^\d{4}(?:-\d{2}){2}t\d{2}(?:-\d{2}){2}-\d{3}z$/;

function docker(args, options = {}) {
  const result = spawnSync('docker', args, {
    cwd: workspace,
    encoding: 'utf8',
    stdio: options.capture ? ['ignore', 'pipe', 'inherit'] : 'inherit',
    env: options.env,
    windowsHide: true,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Docker failed: ${args[0]} (exit ${result.status ?? result.signal})`);
  return result.stdout?.trim();
}

function snapshotImage(id) {
  return `movie-ticket-backend-snapshot:${id}`;
}

async function createSnapshot(build) {
  const id = new Date().toISOString().replace(/[:.]/g, '-').toLowerCase();
  const tag = snapshotImage(id);
  if (build) {
    docker([...compose, 'build', 'backend'], { env: { ...process.env, LOCAL_BACKEND_IMAGE: tag } });
  } else {
    const container = docker([...compose, 'ps', '--all', '--quiet', 'backend'], { capture: true });
    if (container.includes('\n')) throw new Error('Expected exactly one local backend container.');
    const source = container
      ? docker(['container', 'inspect', '--format', '{{.Image}}', container], { capture: true })
      : localImage;
    const image = docker(['image', 'inspect', '--format', '{{.Id}}', source], { capture: true });
    docker(['image', 'tag', image, tag]);
  }
  const image = docker(['image', 'inspect', '--format', '{{.Id}}', tag], { capture: true });
  const archive = join(snapshots, `${id}.tar`);
  const partial = `${archive}.partial`;
  await mkdir(snapshots, { recursive: true });
  docker(['image', 'save', '--output', partial, tag]);
  await rename(partial, archive);

  console.log(`Snapshot: ${id}\nImage: ${image}\nArchive: ${archive}`);
  console.log(`Rollback latest: npm run backend:rollback\nRollback this snapshot: npm run backend:rollback -- ${id}`);
}

async function selectSnapshot(requestedId) {
  const entries = await readdir(snapshots, { withFileTypes: true }).catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  const ids = entries
    .filter(entry => entry.isFile() && entry.name.endsWith('.tar'))
    .map(entry => entry.name.slice(0, -4))
    .filter(id => snapshotIdPattern.test(id));

  if (requestedId !== undefined) {
    if (!ids.includes(requestedId)) throw new Error(`Snapshot not found: ${requestedId}`);
    return requestedId;
  }

  const latestId = ids.sort().at(-1);
  if (!latestId) throw new Error('No backend snapshots found. Run npm run backend:snapshot first.');
  return latestId;
}

function rollback(id) {
  console.log(`Restoring snapshot: ${id}`);
  const tag = snapshotImage(id);
  docker(['image', 'load', '--input', join(snapshots, `${id}.tar`)]);
  docker(['image', 'inspect', '--format', '{{.Id}}', tag]);
  docker([...compose, 'start', '--wait', 'postgres']);
  docker([...compose, 'up', '--no-deps', '--no-build', '--pull', 'never', '--wait', 'backend'], {
    env: { ...process.env, LOCAL_BACKEND_IMAGE: tag },
  });
  console.log(`Backend restored from ${id} at http://127.0.0.1:8080/api/v1/health`);
}

const [command, id, ...extra] = process.argv.slice(2);
try {
  if (command === 'snapshot' && (id === undefined || id === '--build') && extra.length === 0) {
    await createSnapshot(id === '--build');
  } else if (command === 'rollback' && (id === undefined || snapshotIdPattern.test(id)) && extra.length === 0) {
    rollback(await selectSnapshot(id));
  } else {
    throw new Error('Usage: node scripts/backend-snapshot.mjs snapshot [--build] | rollback [snapshot-id]');
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
