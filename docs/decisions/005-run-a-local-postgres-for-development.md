# 005. Run a local Postgres for development

- **Status**: accepted
- **Context**: Working on the app shouldn't need Docker or a settings file, and several copies of the project must run side by side.
- **Decision**: `pnpm dev` and the tests start real Postgres 18 from the `embedded-postgres` package. Each copy keeps its data in its own `.data/postgres` and uses a free port. `DATABASE_URL` selects another server instead.
- **Consequences**:
  - Development, tests, and production run the same database. CI also tests against the `postgres:18-alpine` image.
  - Installing downloads about 120 MB on a Mac, and less on Linux. The production image leaves it out.
  - The package only has beta versions, so `apps/api/package.json` pins an exact one.
