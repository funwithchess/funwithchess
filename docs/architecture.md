# How it works

```
browser ──── Chess.com            public games
   │
   ├── Stockfish (WebAssembly)    analysis on the person's device
   │
   ├── Cloudflare Worker          the site
   │
   └── API (Bun) ── Postgres      accounts, lessons, ranking, feedback
          │
          └── Valkey queue ── worker ── Stockfish    only for slow devices
```

The site works without the API. Then there is no account, ranking, feedback form or help for slow devices.

## A review, step by step

1. The browser asks Chess.com for the person's public games.
2. Stockfish looks at every position quickly. `packages/coach` keeps the few where the person's move cost the most.
3. Those few are searched again, deeper, to be sure.
4. At most three stay. If none is worth it, the answer is "Boa partida".
5. `explain.ts` looks for a cause it can prove on the board: a threat not seen, a piece left alone, a bad exchange, a double attack, a mate, a missed chance. No language model is involved.

A device with fewer than four cores, or one where the engine fails, asks the API instead. The queue shares the server fairly, so one person cannot hold it. The same game is never analysed twice.

Nothing runs in the background for people who are away.

## A full analysis

`analyseGame` looks at every position, keeps three continuations, and grades each move by how much of the chance of winning it gave away. It always runs on the person's device: it is much longer than a review, and the server is shared.

**Accuracy** uses [the formula Lichess published](https://lichess.org/page/accuracy). Chess.com does not publish its own, so when a game was already reviewed there we show its number. On 26 sides of real games, ours was 5 points away on average.

## Where data lives

- **Browser (`localStorage`):** lessons, the Chess.com username, the open game with a coach, countries already looked up, the last pasted game, measured accuracies, and how many games were played on each day of the year.
- **Account:** the same lessons, plus e-mail and an invented nickname. `mergeProgress` joins two devices: every lesson is kept, and the latest answer wins.
- **Reviews:** moves and lessons only. No names.
- **Signing out** copies the lessons to the account, then empties the browser. If the copy fails, nothing is erased.

## The coach as an opponent

Stockfish lists the possible moves, and the level decides how often a worse one is played. Measured on 160 positions from real games: "Tranquila" loses 104 centipawns per move on average, "Equilibrada" 61 and "Firme" 26. These are not ratings; nobody has measured them against people yet.

## Known limits

- **Ranking:** the browser says which lessons were remembered, so a changed client can cheat. There is no prize, and players are anonymous.
- **Ranking movement** compares each place now with the place 24 hours ago, computed from the same rows. Nothing else is stored.
- **Similar level** means within 200 points on Chess.com. The rating also comes from the browser.
- **Chess.com** keeps its answers for up to a minute, so a game that just ended can take that long to appear.

## Choices

| Choice | Why |
|---|---|
| Static landing page | People, search engines and AI assistants read it without running code |
| Analysis in the browser | Free to run, private, and it grows with the number of people |
| Same Stockfish build on both sides | The same game gives the same lesson |
| No password | Nothing to leak. A code by e-mail, Google or GitHub |
| E-mail behind one small interface | `apps/api/src/mail/provider.ts`. Changing service is a variable, not a rewrite |
| RustFS for files | Works with any S3 storage; MinIO's open edition stopped active development |
