import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { anyFreePort, startPostgres } from '../apps/api/scripts/postgres.ts';

// Runs the production build with its own database. Needs no Docker.
export default async function setup() {
  const folder = await mkdtemp(join(tmpdir(), 'app-e2e-'));
  const postgres = await startPostgres(join(folder, 'postgres'), { durable: false });
  const port = await anyFreePort();
  const url = `http://localhost:${port}`;
  const env = {
    PATH: process.env.PATH,
    NODE_ENV: 'production' as const,
    PORT: String(port),
    LOG_LEVEL: 'warn',
    DATABASE_URL: postgres.appUrl,
    AUTH_RATE_LIMIT_PER_MINUTE: '1000',
    RATE_LIMIT_PER_MINUTE: '10000',
    SHUTDOWN_DRAIN_SECONDS: '0',
  };
  const owner = { ...env, MIGRATION_DATABASE_URL: postgres.ownerUrl, SEED_DEMO_DATA: 'true' };
  execFileSync('node', ['apps/api/src/db/migrate.ts'], { env: owner });
  execFileSync('node', ['apps/api/src/db/seed.ts'], { env: owner });
  const app = spawn(
    'node',
    ['--import', './apps/api/src/instrumentation.ts', 'apps/api/src/index.ts'],
    { env, stdio: 'inherit' },
  );
  const teardown = async () => {
    if (app.exitCode === null) {
      app.kill('SIGTERM');
      await once(app, 'exit');
    }
    await postgres.stop();
    await rm(folder, { recursive: true, force: true });
  };

  const deadline = Date.now() + 30_000;
  while (!(await fetch(`${url}/readyz`).catch(() => undefined))?.ok) {
    if (app.exitCode !== null || Date.now() > deadline) {
      await teardown();
      throw new Error('The app did not start');
    }
    await new Promise((done) => setTimeout(done, 100));
  }
  process.env.E2E_URL = url;
  return teardown;
}
