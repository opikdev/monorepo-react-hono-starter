---
name: add-feature
description: Add a feature that people see and that saves data, from the database table to the page. Use whenever a request adds a new kind of thing to the app, such as projects, tasks, or comments, or a new endpoint with a page.
---

# Add a feature

`notes` is the example for every step. Read its files first, and copy their shape.

1. **Table.** Add it to `apps/api/src/db/schema.ts` with `id`, timestamps, `userId`, and an index on each foreign key. Delete its rows with their user, as `notes` does with `onDelete('cascade')`, or people can't delete their account. Then run `pnpm db:generate --name add_<name>`, and read the SQL it wrote.
2. **ID prefix.** Add one to `apps/api/src/platform/public-id.ts`, such as `note`.
3. **Limits.** Put lengths and other limits that both the form and the API check in `packages/shared/src/index.ts`.
4. **API.** Copy `apps/api/src/features/notes/`: `store.ts` holds the queries, and `routes.ts` holds the endpoints. Every query filters by the signed-in user's ID. Chain each route with `.openapi()`, and return `c.json(body, status)`, so the web app gets its types. Keep the `Idempotency-Key` on endpoints that create something, and paging on lists that can grow past 100. Add the router to `apps/api/src/app.ts` in the same chain as the others.
5. **API tests.** Copy `apps/api/test/integration/notes.test.ts`. Always test that one user can't read or change another user's data.
6. **Web calls.** Copy `apps/web/src/features/notes/api.ts`. The endpoint shows up on `api` as soon as step 4 is saved, with nothing to generate.
7. **Pages.** Copy the components, and the route files in `apps/web/src/routes/_authenticated/`. Run `pnpm gen:routes`. In `apps/web/src/routes/__root.tsx`, add a header link in a group next to the app's name, not beside **Log out**, where it doesn't fit on a phone.
8. **Web tests.** Add the endpoints to `apps/web/test/mocks/`, and copy `notes.test.tsx`. Add each page to `e2e/pages.ts`, which checks its accessibility, title, and focus. Create a row in `signUpWithData()` in `e2e/fixtures.ts`, so those checks see a page with data.
9. **Demo data.** Add a row or two in `apps/api/src/db/seed.ts`, so the page isn't empty in development. The seed runs only on an empty database, so stop `pnpm dev`, delete `.data/`, and start it again. That also applies the migration.
10. **Check.** Run `pnpm verify`, then `pnpm build && pnpm test:e2e`. Then use the page in `pnpm dev`, at phone width too. Without a browser of your own, write a short Playwright script, and delete it after.
11. **Changelog.** Add a line under `## [Unreleased]` in `CHANGELOG.md`.

Leave out what the feature doesn't need. Version checks (`ETag` and `If-Match`) matter only when people edit text that someone else could be editing too.
