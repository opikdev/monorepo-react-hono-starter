# Agent guide

A React web app and a Hono API in one pnpm workspace, served from one address. `notes` is the sample feature.

| Path | Purpose |
|---|---|
| `apps/api/` | Hono API with Drizzle and Postgres. `src/app.ts` lists the routes |
| `apps/web/` | React app with TanStack Router and Query, Tailwind, and shadcn/ui on Base UI |
| `packages/shared/` | Limits that the forms and the API both check |
| `e2e/` | Browser tests of both apps together |
| [docs/architecture.md](docs/architecture.md) | How requests, types, and pages flow |
| [docs/customize.md](docs/customize.md) | How to add a feature or an app, and how to remove parts |
| [docs/deploy.md](docs/deploy.md) | Settings, and how to go live |
| [docs/errors.md](docs/errors.md) | Every error the API can return |
| [docs/decisions/](docs/decisions/) | Why it's built this way |
| `.agents/skills/` | Step-by-step guides for recurring tasks |
| `.mcp.json` | MCP servers for this project |

## Commands

Run them from the top folder. The tests need Chromium, so run `pnpm exec playwright install chromium` once.

| Task | Command |
|---|---|
| Run both apps and Postgres | `pnpm dev`, which prints the address |
| Run all gates | `pnpm verify` |
| Test in a browser | `pnpm build && pnpm test:e2e` |
| Create a migration | `pnpm db:generate --name <what_it_does>` |
| Update the route list after adding, moving, or deleting a route file | `pnpm gen:routes` |
| Test one app | `pnpm --filter @repo/api test`, or `@repo/web` |

## Rules

- Run `pnpm verify` before committing or calling work done. If you changed a page, a user flow, headers, or startup, run `pnpm build && pnpm test:e2e` too.
- If the check blocks you, fix the cause. Never edit `.agents/check.sh`, `.githooks/`, or the harness workflow to get past it, and never use `--no-verify`. If the request can't be done without that, stop and ask.
- After cloning, run `git config core.hooksPath .githooks` once to turn on the hook. It runs `.agents/check.sh` only, so still run `pnpm verify`.
- To add a feature, follow the [add-feature skill](.agents/skills/add-feature/SKILL.md).

### API

- Scope every query to the signed-in user's ID. Return 404, not 403, for someone else's data.
- Chain each route with `.openapi()`, and return `c.json()` with an explicit status. Otherwise the web app loses its types.
- Throw `ProblemError` for every failure. Add new types to `src/platform/problem.ts` and `docs/errors.md`.
- Change the database in `src/db/schema.ts`, then create a migration, and restart `pnpm dev` to apply it. Never edit one that's committed.
- Stores don't import Hono, and features don't import each other, except `features/auth/middleware.ts`. Tests enforce this.

### Web

- Call the API only from a feature's `api.ts`, through `request()`. Import only types from `@repo/api`. Tests enforce both.
- Load page data in the route's `loader` with `ensureQueryData`, and read it with `useSuspenseQuery`.
- Never handle the login token, and never keep anything private in `localStorage`, `sessionStorage`, or URLs.
- Start every component that uses react-hook-form with `'use no memo'`, and read form state in children with `useFormState`.
- The Content-Security-Policy blocks inline scripts, inline styles, and `innerHTML`, but isn't active in `pnpm dev`. Add components with `pnpm exec shadcn add` in `apps/web`.
- Give every page one `PageHeading`. Use the colors in `src/index.css`.

### Both

- Put a limit that both sides check in `packages/shared`. Never import one app's code from the other, except types.
- Add a package that both apps use to the `catalog` in `pnpm-workspace.yaml`.
- Don't edit files listed in `.baseline.sha256`. They come from [opikdev/starters](https://github.com/opikdev/starters).
- Fix any doc your change makes wrong, in the same change.
- Record significant decisions with the `record-decision` skill.
