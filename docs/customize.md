# Customize the app

## Add a feature

Follow the [add-feature skill](../.agents/skills/add-feature/SKILL.md), or ask a coding agent to. It goes from the database table to the page, with `notes` as the example.

## Change the look

Colors, fonts, and corners are in `apps/web/src/index.css`. Add ready-made components with [shadcn/ui](https://ui.shadcn.com):

```sh
cd apps/web
pnpm exec shadcn add <component>
```

If a component needs a package that isn't installed, add it with `pnpm add` in `apps/web`. Then run `pnpm format` and `pnpm build && pnpm test:e2e` from the top folder. The browser tests fail if a component breaks the security policy or an accessibility rule.

## Add another app or package

1. Create a folder in `apps/` or `packages/` with a `package.json` named `@repo/<name>`. It joins the workspace by itself.
2. Extend `tsconfig.base.json`, and add `typecheck` and `test` scripts. `pnpm verify` runs them.
3. To use a package elsewhere, add `"@repo/<name>": "workspace:*"` there, and run `pnpm install`.
4. If it runs during development, start it in `scripts/dev.ts`. If the image needs it, copy it in the `Dockerfile`.

Packages need no build. Point `exports` at the TypeScript source, as `packages/shared` does.

When `pnpm verify` gets slow, add [Turborepo](https://turborepo.com/docs/getting-started/add-to-existing-repository) to skip work that hasn't changed. [Decision 003](decisions/003-use-pnpm-workspaces-without-a-build-tool.md) explains why it isn't here yet.

## Host the web app somewhere else

Set `SERVE_WEB=false`, and the server answers only API requests. Upload `apps/web/dist` to your host, and have it:

- pass `/api/` to the API on the same address, so login cookies work
- answer every path that isn't a file with `index.html`
- send the headers in `apps/api/src/platform/web.ts`

## Remove the notes

1. In `apps/api`, delete `src/features/notes/` and `test/integration/notes.test.ts`. Remove notes from `src/app.ts`, `src/db/schema.ts`, `src/db/seed.ts`, and `src/platform/public-id.ts`.
2. Run `pnpm db:generate --name drop_notes`.
3. In `apps/web`, delete `src/features/notes/` and `src/routes/_authenticated/notes/`. Remove notes from `src/routes/__root.tsx`, and `test/mocks/`, then run `pnpm gen:routes`.
4. Remove the note limits from `packages/shared/src/index.ts`, and note pages from `e2e/`.
5. Run `pnpm typecheck` to find what's left, such as tests that use notes as their example. Point them at your own feature.

Add your own feature first. It's easier to copy the notes before they're gone.
