# Contributing

Thank you for helping. Issues and pull requests are welcome in Portuguese or English.

## Before you write code

- **Small fix:** open a pull request.
- **New feature or a change in how something looks:** open an issue first, so nobody works for nothing.
- **Security problem:** do not open an issue. Use "Report a vulnerability" in the repository's Security tab.

## Rules

- Text people read comes in Brazilian Portuguese, English and Spanish. Change the three together. Code, comments and documentation are English.
- The person is rated about 400 to 1000. If they would not understand a word, change it. See [DESIGN.md](DESIGN.md).
- The coach never invents. Every sentence comes from a fact the engine or the rules can prove.
- Names say what the code does. A comment says why, in two lines at most.
- Fix the cause. No workarounds, no unused options.
- A bug fix comes with a test that failed before it.

Run `bun run check` before you push. If you changed the API, run `bun run test:api` too.

## Commits

We follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/):

```
type(scope): what this commit does
```

```
feat(web): add the language menu to the profile
fix(coach): stop calling a fair exchange a mistake
docs: explain how to add a language
```

| Type       | Use it for                              |
| ---------- | --------------------------------------- |
| `feat`     | Something new for the person            |
| `fix`      | Something that was broken               |
| `docs`     | Documentation only                      |
| `refactor` | Same behaviour, better code             |
| `perf`     | Same behaviour, faster                  |
| `test`     | Tests only                              |
| `ci`       | GitHub Actions                          |
| `chore`    | Dependencies, settings and other upkeep |

**Scopes:** `web`, `api`, `mcp`, `coach` or `ui`. Leave it out when the change is about the whole repository.

- One idea per commit. If the title needs "and", make two commits.
- Write the title in English, as an order ("add", not "added"), in lower case, up to 72 characters, with no full stop.
- When the reason is not obvious, leave an empty line and explain why.
- For a change that breaks something people rely on, put `!` before the colon: `feat(api)!: rename the review route`.

## Pull requests

- One subject per pull request. Small ones are read sooner.
- The title follows the same format as a commit.
- Fill in the template: what changes for the person using the app, why, and how you tested it.
- Add a picture when a screen changes, on a phone and on a computer.

By contributing you agree to share your work under [AGPL-3.0](LICENSE).

## Another language

1. Add its code to `LANGUAGES` in `packages/coach/src/language.ts`.
2. Run `bun run typecheck`. It lists every table that misses the language: lessons, app, legal pages, emails and nicknames.
3. Copy the English file of each and translate it: `packages/coach/src/lesson/`, and `i18n/`, `landing/text/` and `legal/text/` in `apps/web/src/`.
4. Add the public addresses to `apps/web/src/i18n/site.ts` and the three routes, as in `apps/web/src/routes/en/`.
5. Look at the pages at 360 px: the menu and the buttons have little room.
