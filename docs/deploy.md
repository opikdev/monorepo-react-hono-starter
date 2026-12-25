# Go live

The app is one Docker image that needs a Postgres 18 database. It runs anywhere that runs containers.

## Settings

The server stops at startup if one of these is wrong.

| Setting | Default | What it is |
|---|---|---|
| `DATABASE_URL` | Required | Connects as `api_app` |
| `PORT` | `3000` | Where the server listens |
| `TRUST_PROXY_HOPS` | `0` | How many proxies add to `X-Forwarded-For`. Usually `1` in production |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn`, `error`, or `silent` |
| `SERVE_WEB` | `true` | `false` serves only the API |
| `DOCS_ENABLED` | `false` | `true` shows `/api/docs` and `/api/openapi.json` to everyone |
| `CORS_ORIGINS` | Empty | Comma-separated sites, other than this one, whose pages may call the API |
| `DATABASE_POOL_MAX` | `10` | Database connections per server |
| `DATABASE_STATEMENT_TIMEOUT_MS` | `5000` | Stops slow queries |
| `SESSION_TTL_HOURS` | `168` | How long a login lasts. At most 9600 |
| `RATE_LIMIT_PER_MINUTE` | `300` | API requests per network |
| `AUTH_RATE_LIMIT_PER_MINUTE` | `10` | Sign-ups, logins, and account deletions per network |
| `LOGIN_FAILURE_LIMIT` | `5` | Wrong passwords per email address in each window |
| `LOGIN_FAILURE_WINDOW_SECONDS` | `900` | That window |
| `SHUTDOWN_DRAIN_SECONDS` | `5` | How long `/readyz` fails before the server stops taking requests |
| `SHUTDOWN_TIMEOUT_SECONDS` | `30` | How long open requests get to finish |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | Empty | Where to send traces, errors, and metrics |

Keep the database addresses in your platform's secret store, never in the image.

## Set up the database

1. Run `apps/api/docker/postgres/init.sql` once as the database owner. It creates `api_app`.
2. Give `api_app` your own password, because the file has a development one. psql's `\password` keeps it out of files and shell history:

   ```sh
   psql '<OWNER_URL>' -c '\password api_app'
   ```

3. Turn on your provider's backups, with point-in-time recovery.

Add `?sslmode=verify-full` to the database addresses when Postgres isn't on a private network.

## Deploy a version

Pushing a `vX.Y.Z` tag tests the app, then builds, scans, and publishes the image to `ghcr.io`.

1. Migrate the database with the new image, as the owner. Running it more than once, or from several servers at once, is safe:

   ```sh
   docker run --rm -e MIGRATION_DATABASE_URL='<OWNER_URL>' <IMAGE> node apps/api/src/db/migrate.ts
   ```

2. Start the new image, and send it traffic when `/readyz` returns 200.
3. Use `/healthz` to decide when to restart a server. It doesn't check the database, so an outage there doesn't cause restarts.
4. Give a server 45 seconds to stop, so open requests can finish.

The old version keeps running during a deploy, and people keep old pages open, so make each change work with both. For example, stop using a column in one release, and drop it in the next.

## Put a proxy in front

The server speaks plain HTTP, so your platform or proxy must provide HTTPS. Login cookies need it everywhere except on `localhost`. Make sure people can't reach the server without going through the proxy.

Rate limits count per network, which the server reads from `X-Forwarded-For`. Set `TRUST_PROXY_HOPS` to the number of proxies that add to that header. If it's too high, clients can fake their address. If it's too low, everyone shares one limit.

Deleting an account sends the password in the body of a `DELETE` request, which some proxies drop. Try it once through yours.

## Load something from another site

The browser may load scripts, styles, and data only from your own address. To allow another one, such as an error tracker, add it to the matching line in `apps/api/src/platform/web.ts`. Then run `pnpm build && pnpm test:e2e`, which fails on anything the policy blocks.

`reportError` in `apps/web/src/lib/reporting.ts` receives every error a page doesn't handle. It logs to the browser's console until you send it somewhere.

## Run several servers

Logins and rate limits are in Postgres, so any server can answer any request. Keep `DATABASE_POOL_MAX` times the number of servers below your database's connection limit.
