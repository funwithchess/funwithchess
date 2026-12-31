# Notes for coding agents

Read [CONTRIBUTING.md](CONTRIBUTING.md) first: its rules apply to you. For anything visible, read [DESIGN.md](DESIGN.md). For where code belongs, read [docs/architecture.md](docs/architecture.md).

- `packages/coach` must run in the browser, in Bun and in Node. Keep screens and network servers out of it.
- `apps/web` imports components from `packages/ui`, never from `@base-ui/react`.
- `apps/web/src/routeTree.gen.ts` is generated. Do not edit it.
- After changing `apps/api/src/schema.ts`, run `bun run db:generate` in `apps/api` and commit the migration.
- Use the versions in the `catalog` of `package.json`.
- Finish with `bun run check`. For screens, also look at the page at 360 px and 1280 px.
