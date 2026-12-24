import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { anyFreePort, type LocalPostgres, startPostgres } from '../apps/api/scripts/postgres.ts';

const root = resolve(import.meta.dirname, '..');
const api = resolve(root, 'apps/api');
const web = resolve(root, 'apps/web');
const readyTimeoutMs = 60_000;

process.chdir(root);
const shellPort = process.env.PORT;
if (existsSync('.env')) process.loadEnvFile('.env');

let postgres: LocalPostgres | undefined;
let stopping = false;
const children = new Set<ReturnType<typeof spawn>>();

function start(args: string[], env: NodeJS.ProcessEnv, cwd = root) {
  const child = spawn(process.execPath, args, { stdio: 'inherit', env, cwd });
  children.add(child);
  return new Promise<number>((done) => {
    child.once('exit', (code) => {
      children.delete(child);
      done(code ?? 1);
    });
  });
}

function stopAll() {
  stopping = true;
  for (const child of children) child.kill('SIGTERM');
}

async function runOnce(script: string, env: NodeJS.ProcessEnv) {
  const code = await start([script], env);
  if (code !== 0 && !stopping) throw new Error(`${script} failed`);
}

async function waitForApi(url: string) {
  const deadline = Date.now() + readyTimeoutMs;
  while (!stopping) {
    if ((await fetch(`${url}/healthz`).catch(() => undefined))?.ok) return;
    if (Date.now() > deadline) throw new Error('The API did not start. Its log is above.');
    await new Promise((done) => setTimeout(done, 100));
  }
}

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) process.on(signal, stopAll);

async function main(): Promise<number> {
  const env: NodeJS.ProcessEnv = {
    DOCS_ENABLED: 'true',
    LOG_LEVEL: 'warn',
    ...process.env,
    SERVE_WEB: 'false',
    SHUTDOWN_DRAIN_SECONDS: '0',
  };
  if (!env.DATABASE_URL) {
    console.log('Starting local Postgres in .data/postgres');
    postgres = await startPostgres('.data/postgres');
    env.DATABASE_URL = postgres.appUrl;
    env.MIGRATION_DATABASE_URL = postgres.ownerUrl;
    if (!stopping) await runOnce('apps/api/src/db/migrate.ts', env);
    if (!stopping) await runOnce('apps/api/src/db/seed.ts', env);
  }
  if (stopping) return 0;

  const apiPort = await anyFreePort();
  const apiUrl = `http://localhost:${apiPort}`;
  const apiExit = start(
    ['--watch', '--watch-preserve-output', 'src/index.ts'],
    { ...env, PORT: String(apiPort) },
    api,
  );
  await Promise.race([waitForApi(apiUrl), apiExit]);
  if (stopping) return 0;

  // Vite picks the next free port itself, and prints the address once it listens.
  const vite = resolve(
    createRequire(resolve(web, 'package.json')).resolve('vite/package.json'),
    '../bin/vite.js',
  );
  const port = process.env.PORT;
  const portOptions = port ? ['--port', port, ...(shellPort ? ['--strictPort'] : [])] : [];
  if (postgres) console.log('\nSign in as demo@example.com with demo-password-123');
  console.log('API docs are at /api/docs');
  const webExit = start(
    [vite, '--clearScreen', 'false', ...portOptions],
    { ...process.env, API_URL: apiUrl },
    web,
  );

  const code = await Promise.race([apiExit, webExit]);
  const wasAsked = stopping;
  stopAll();
  await Promise.all([apiExit, webExit]);
  return wasAsked ? 0 : code;
}

try {
  process.exitCode = await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  if (error instanceof Error && error.cause) console.error(error.cause);
  process.exitCode = 1;
} finally {
  stopAll();
  await postgres?.stop();
}
