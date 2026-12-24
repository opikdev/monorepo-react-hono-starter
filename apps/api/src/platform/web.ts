import { existsSync } from 'node:fs';
import { extname, join } from 'node:path';
import { serveStatic } from '@hono/node-server/serve-static';
import type { Context, Hono } from 'hono';
import type { AppEnv } from './router.ts';

const headers = {
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data:",
    "connect-src 'self'",
    "font-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "require-trusted-types-for 'script'",
    "trusted-types 'none'",
  ].join('; '),
  'Permissions-Policy':
    'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()',
};

function setHeaders(c: Context, cacheControl: string) {
  for (const [name, value] of Object.entries(headers)) c.header(name, value);
  c.header('Cache-Control', cacheControl);
}

/** Serves the built web app. The browser routes its pages, so every page address gets index.html. */
export function mountWeb(app: Hono<AppEnv>, root: string) {
  if (!existsSync(join(root, 'index.html'))) {
    throw new Error(`No web app in ${root}. Run pnpm build first, or set SERVE_WEB=false.`);
  }
  const asset = serveStatic({
    root,
    precompressed: true,
    // Vite puts a hash of the content in each of these names, so browsers can keep them for good.
    onFound: (_, c) => setHeaders(c, 'public, max-age=31536000, immutable'),
  });
  const file = serveStatic({
    root,
    precompressed: true,
    onFound: (_, c) => setHeaders(c, 'no-cache'),
  });
  const page = serveStatic({
    root,
    path: 'index.html',
    precompressed: true,
    onFound: (_, c) => setHeaders(c, 'no-cache'),
  });

  app.get('*', (c, next) => {
    const { path } = c.req;
    if (path === '/api' || path.startsWith('/api/')) return next();
    if (path.startsWith('/assets/')) return asset(c, next);
    return extname(path) ? file(c, next) : page(c, next);
  });
}
