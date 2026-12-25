# Architecture

One server answers the browser. Paths under `/api/` go to the API, and every other path gets the web app.

```mermaid
flowchart LR
  browser[Browser] -- "/, /assets/*" --> files[Built web app]
  browser -- "/api/v1/*, with login cookie" --> routes[API routes]
  subgraph server[One Node server]
    files
    routes --> stores[Stores]
  end
  stores --> db[(Postgres)]
```

In development, Vite serves the web app with live updates, and passes `/api/` to the API, which runs next to it. The browser sees one address either way.

## How types cross over

1. A route in `apps/api/src/features/*/routes.ts` describes what it takes and returns with Zod.
2. `apps/api/src/app.ts` chains the routes, and exports their combined type as `AppType`.
3. `apps/web/src/lib/api/client.ts` creates Hono's client from that type. `api.notes.$get()` then knows its input and its answer.

Only types cross over, and TypeScript removes them from the build. `packages/shared` holds the few values both sides need, such as the longest title.

## How a request flows

1. `src/app.ts` adds a request ID, logs, and security headers. For `/api/v1/`, it also refuses changes sent from another site, limits the body size, and counts the request against the rate limits.
2. `requireAuth` finds the user from the cookie or bearer token.
3. The route checks the input, and calls the feature's `store.ts`, which runs the queries.
4. A failure throws `ProblemError`. The browser gets a standard error with a type, listed in [Errors](errors.md). Unexpected errors are logged, and the browser only sees a request ID.

## How a page loads

1. `src/routes/__root.tsx` asks the API once who is signed in, and remembers the answer.
2. Pages under `src/routes/_authenticated/` send signed-out visitors to `/login`, then back.
3. The route's `loader` starts loading data together with the page's code. Pointing at a link does both early.
4. The page reads the same data with `useSuspenseQuery`. Focus moves to its heading.

A 401 later on, other than a wrong password, clears what was loaded and asks the person to sign in again.

## Where things live

| Path | Holds |
|---|---|
| `apps/api/src/features/` | One folder per feature: `routes.ts` and `store.ts` |
| `apps/api/src/platform/` | Shared parts: errors, rate limits, logs, and `web.ts`, which serves the web app |
| `apps/api/src/db/` | Schema, connection, migration runner, and demo data |
| `apps/web/src/routes/` | One file per page |
| `apps/web/src/features/` | One folder per feature: `api.ts`, forms, and components |
| `apps/web/src/components/` | Shared components. `ui/` comes from shadcn/ui |
| `apps/web/src/lib/` | The API client, error messages, and small helpers |

Each app has a `test/unit/architecture.test.ts` or `test/architecture.test.ts` that fails when code imports something it shouldn't.

## Saving safely

- **Two people editing:** every note has a version. Saving an old version is refused, and the form shows both texts.
- **Sending twice:** the form sends an `Idempotency-Key` with a new note, so a retry after a lost connection doesn't create it twice.
- **Deleting an account:** the password is checked, then the user's row is deleted, and the database removes everything that points to it. See [Decision 008](decisions/008-delete-accounts-at-once.md).
- **Database users:** `api_owner` owns the tables and runs migrations. The app connects as `api_app`, which can't change the schema.

## Tests

| Tests | Run | Against |
|---|---|---|
| API | `pnpm --filter @repo/api test` | A temporary Postgres |
| Web | `pnpm --filter @repo/web test`, in Chromium | A pretend API in `apps/web/test/mocks/`, typed by the real one |
| Both together | `pnpm test:e2e`, in Chromium | The production build and a temporary Postgres |
| Image | `scripts/check-image.sh`, with Docker | The Docker image and the Postgres image |
