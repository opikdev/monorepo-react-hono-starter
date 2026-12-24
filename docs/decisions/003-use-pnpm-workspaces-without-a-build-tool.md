# 003. Use pnpm workspaces without a build tool

- **Status**: accepted
- **Context**: Turborepo and Nx cache builds and run them in order. This repo has one build, of the web app, which takes about a second, and the packages need no build at all.
- **Decision**: Use pnpm workspaces and plain scripts.
- **Consequences**:
  - Nothing extra to learn, configure, or update.
  - Every check runs in full each time, which takes well under a minute.
  - Add Turborepo when that gets slow. It reads the same scripts, so nothing has to move.
