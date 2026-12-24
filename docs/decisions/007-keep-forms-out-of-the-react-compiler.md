# 007. Keep forms out of the React Compiler

- **Status**: accepted
- **Context**: The React Compiler skips work when inputs don't change. react-hook-form expects its `register()` to run on every render, and showed old values in the edit form without it.
- **Decision**: Compile the app, but start each component that uses react-hook-form with `'use no memo'`. A test fails if one doesn't.
- **Consequences**:
  - Forms work as react-hook-form's docs describe.
  - Form components aren't sped up, which doesn't show at their size.
