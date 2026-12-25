# React and Hono monorepo starter

A React web app and its API in one repo. The web app reads the API's types straight from its code, so a change on one side shows up on the other at once. One command runs both, with their own database.

[![CI](https://github.com/opikdev/monorepo-react-hono-starter/actions/workflows/ci.yml/badge.svg)](https://github.com/opikdev/monorepo-react-hono-starter/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## Features

- **One command:** `pnpm dev` starts the web app, the API, and Postgres. It needs no Docker and no settings file.
- **Types that can't go stale:** rename a field in the API, and the web app's code shows an error. There's no client to generate and no package to rebuild.
- **One thing to deploy:** a single Docker image serves the web app and the API from the same address.
- **A real first feature:** sign-up, login, account deletion, and notes, with paging, and a warning when two people edit the same note.
- **Safe by default:** login cookies that scripts can't read, rate limits, a strict Content-Security-Policy, and a check that one user can't open another's notes.
- **For everyone:** light and dark colors, keyboard access, and accessibility tests on every page.
- **Current tools:** React 19, Vite 8, TanStack Router and Query, Tailwind CSS 4, shadcn/ui, Hono 5, Drizzle, and Postgres 18.
- **Agent-ready:** `AGENTS.md`, skills, and checks that keep coding agents on track.

## Quick start

You need Node 26 or later and pnpm:

```sh
git clone https://github.com/opikdev/monorepo-react-hono-starter
cd monorepo-react-hono-starter
pnpm install
pnpm dev
```

Open <http://localhost:3000>, and sign in as `demo@example.com` with `demo-password-123`. If port 3000 is taken, `pnpm dev` uses the next free one and prints the address.

To run the production image instead, with only Docker installed, run `docker compose up --build --wait app` and open <http://localhost:3000>.

## Start your own project

Create a renamed copy with [pik](https://github.com/opikdev/pik). It downloads this starter's latest release, then sets your project name and GitHub owner:

```sh
pik new monorepo-react-hono-starter my-app
```

Or select **Use this template** on GitHub. That copy keeps the name `monorepo-react-hono-starter` and the owner `opikdev`, so follow `pik.yaml` by hand: swap the `replace` text, delete the `exclude` paths, and run the `setup` commands.

## Usage

Run every command from the top folder.

| Task | Command |
|---|---|
| Run everything, with live updates | `pnpm dev` |
| Read the API's docs | `pnpm dev`, then open `/api/docs` |
| Create a migration after changing the schema | `pnpm db:generate --name <what_it_does>` |
| Run lint, types, tests, the build, and all checks | `pnpm verify` |
| Test the finished app in a browser | `pnpm build && pnpm test:e2e` |
| Start over with an empty database | Stop `pnpm dev`, and delete `.data/` |

The tests need Chromium. Install it once with `pnpm exec playwright install chromium`.

To add a feature or another app, or to remove the notes, see [Customize the app](docs/customize.md). To publish, see [Go live](docs/deploy.md).

## Project structure

| Path | Purpose |
|---|---|
| `apps/web/` | The React app |
| `apps/api/` | The Hono API, the database schema, and migrations |
| `packages/shared/` | Limits that the forms and the API both check |
| `scripts/dev.ts` | What `pnpm dev` runs |
| `e2e/` | Browser tests of both apps together |
| `docs/` | Guides and [decisions](docs/decisions/) |

[Architecture](docs/architecture.md) explains how the parts work together.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request, and follow the [code of conduct](CODE_OF_CONDUCT.md).

## Security

Report vulnerabilities privately, as described in [SECURITY.md](SECURITY.md).

## License

Released under the [MIT License](LICENSE).
