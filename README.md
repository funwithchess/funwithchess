# Fun with Chess

Learn chess from your own games. Type your Chess.com username, and the app finds the move that changed your last game, lets you try again, and explains **why** in plain words. The lesson comes back days later, so you remember it.

> **Em português:** um site aberto e gratuito para aprender xadrez com as suas próprias partidas. O site fala português, inglês e espanhol; o código e a documentação são em inglês.

Status: works locally, not launched yet.

## What it does

- **Review:** at most three moments per game. You try first, then see the answer.
- **Analyse:** any public Chess.com game or a pasted one, move by move, with accuracy and the best continuations.
- **Remember:** each lesson returns after 1, 3, 7 and 21 days.
- **Masters:** fictional coaches inspired by Lasker, Morphy, Capablanca and Menchik. Each one teaches a different idea.
- **Play:** a calm game against a coach, with no clock, that you can review at the end.
- **No account needed.** Lessons stay in your browser. An account only carries them to other devices.
- **Private by default:** no ads, no trackers. The analysis runs on your own device when it can.

## Run it

You need [Bun](https://bun.sh) 1.5, [Node.js](https://nodejs.org) 26 and Docker.

```sh
cp .env.example .env
bun install
bun run infra   # Postgres, Valkey, file storage and a local mailbox
bun run dev     # site on http://localhost:5190, API on http://localhost:8790
```

Sign-in codes arrive in the local mailbox, on http://localhost:8030.

To work on the site alone, leave `VITE_API_URL` empty in `.env` and skip Docker. Accounts, ranking and feedback stay hidden.

| Command            | What it does                         |
| ------------------ | ------------------------------------ |
| `bun run check`    | Format, lint, types and tests        |
| `bun run test:api` | API tests. They need `bun run infra` |
| `bun run format`   | Formats every file                   |
| `bun run build`    | Builds every app                     |

## Where things are

| Folder           | What is inside                                                                  |
| ---------------- | ------------------------------------------------------------------------------- |
| `apps/web`       | The site and the app: TanStack Start on Cloudflare Workers                      |
| `apps/api`       | Accounts, ranking, feedback and reviews for slow devices: Hono, tRPC, Postgres  |
| `apps/mcp`       | Lets an AI assistant review a game, over [MCP](https://modelcontextprotocol.io) |
| `packages/coach` | Chooses the moments and writes the lessons. No screen, no server                |
| `packages/ui`    | Components, drawings and animations                                             |

Read next: [how it works](docs/architecture.md), [what we teach and why](docs/teaching.md), [the coaches](docs/coaches.md), [design rules](DESIGN.md), [animation](docs/animation.md), [going live](docs/going-live.md), [analytics](docs/analytics.md) and [how to contribute](CONTRIBUTING.md).

## Licence

[AGPL-3.0](LICENSE). You may use, study and change it. If you run a changed version for other people, share your changes under the same licence. See [credits](CREDITS.md).

Independent project, not affiliated with Chess.com. The coaches are fictional characters.
