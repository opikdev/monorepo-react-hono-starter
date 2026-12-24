import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.ts';
import { createLogger } from '../../src/platform/logger.ts';
import { call, db, expectProblem, testConfig } from '../helpers.ts';

let folder: string;
let app: ReturnType<typeof createApp>;

const appWith = (webRoot: string) =>
  createApp({ config: testConfig(), db, logger: createLogger('silent'), webRoot });

beforeAll(async () => {
  folder = await mkdtemp(join(tmpdir(), 'web-test-'));
  const dist = join(folder, 'dist');
  await mkdir(join(dist, 'assets'), { recursive: true });
  await writeFile(join(folder, 'secret.txt'), 'secret');
  await writeFile(join(dist, 'index.html'), '<title>Web app</title>');
  await writeFile(join(dist, 'favicon.svg'), '<svg/>');
  await writeFile(join(dist, 'assets/app-abc123.js'), 'plain');
  await writeFile(join(dist, 'assets/app-abc123.js.br'), 'compressed');
  app = appWith(dist);
});

afterAll(() => rm(folder, { recursive: true, force: true }));

describe('web app', () => {
  it.each(['/', '/notes', '/notes/note_1', '/apiary'])('serves the app on %s', async (path) => {
    const response = await call(app, 'GET', path);
    expect(response.status).toBe(200);
    expect(await response.text()).toContain('Web app');
    expect(response.headers.get('cache-control')).toBe('no-cache');
    expect(response.headers.get('content-security-policy')).toContain("script-src 'self'");
    expect(response.headers.get('content-security-policy')).toContain("frame-ancestors 'none'");
  });

  it('lets browsers keep files with a hash in their name, and sends the smaller copy', async () => {
    const path = '/assets/app-abc123.js';
    const plain = await call(app, 'GET', path);
    expect(await plain.text()).toBe('plain');
    const small = await call(app, 'GET', path, { headers: { 'Accept-Encoding': 'br, gzip' } });
    expect(await small.text()).toBe('compressed');
    expect(small.headers.get('content-encoding')).toBe('br');
    expect(small.headers.get('content-type')).toContain('javascript');
    expect(small.headers.get('vary')).toContain('Accept-Encoding');
    expect(small.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');
  });

  it('serves other files without long caching', async () => {
    const response = await call(app, 'GET', '/favicon.svg');
    expect(response.headers.get('content-type')).toContain('image/svg+xml');
    expect(response.headers.get('cache-control')).toBe('no-cache');
  });

  it.each([
    '/assets/old-123.js',
    '/missing.png',
    '/api',
    '/api/v1/nope',
    '/..%2fsecret.txt',
    '/assets/..%2f..%2fsecret.txt',
    '/%2e%2e/secret.txt',
  ])('answers 404 for %s, and never lets a cache keep it', async (path) => {
    const response = await call(app, 'GET', path);
    expect(response.headers.get('cache-control') ?? '').not.toContain('immutable');
    await expectProblem(response, 404, 'not-found');
  });

  it('answers only reads', async () => {
    expect((await call(app, 'HEAD', '/notes')).status).toBe(200);
    expect((await call(app, 'POST', '/notes', { body: {} })).status).toBe(404);
  });

  it('stops at startup when the web app was never built', () => {
    expect(() => appWith(join(folder, 'nothing'))).toThrow('Run pnpm build first');
  });
});
