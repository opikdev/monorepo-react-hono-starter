# 006. Block inline scripts and styles

- **Status**: accepted
- **Context**: A Content-Security-Policy stops injected code only if it allows no inline scripts. Many libraries add inline styles or set `innerHTML`, which a strict policy blocks.
- **Decision**: Allow scripts and styles only from the app's own files, and turn on Trusted Types. Use components built on Base UI, which work under this policy. Browser tests fail on any violation.
- **Consequences**:
  - Text from a user can't run as code, even if a component shows it wrongly.
  - Code that must run before the page shows, such as the theme, goes in a file in `apps/web/public/`.
  - `pnpm dev` doesn't send the policy, so run `pnpm build && pnpm test:e2e` after adding a library.
