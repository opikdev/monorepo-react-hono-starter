# 002. Share types from the source

- **Status**: accepted
- **Context**: The web app must notice when the API changes. A generated client or a built types package goes stale until someone runs a command, which is the most common complaint about monorepo templates.
- **Decision**: The web app imports the API's `AppType` from its source and calls it with Hono's client. Only types cross over, so no server code reaches the browser. Values that both sides need, such as length limits, live in `packages/shared`, also without a build.
- **Consequences**:
  - A changed field in the API is a type error in the web app at once, with nothing to run.
  - Both apps must use the same Hono version, so it comes from the `catalog` in `pnpm-workspace.yaml`.
  - Type checking slows down with hundreds of routes. Hono's docs explain how to split the client then.
  - Other programs, such as a mobile app, can use `/api/openapi.json` instead.
