# What we teach, and why

The evidence behind the lessons. For screens, see [interface-study.md](interface-study.md). For who says it, see [coaches.md](coaches.md).

## The idea

An engine tells you *what* the best move was. We ask you to think first, then explain *why*, and bring your own mistakes back until you stop making them.

After 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.d3 Nf6 5.Ng5, Black plays 5...h6:

- **An engine:** "h6 is a blunder. O-O was the best move."
- **A coach:** "h6 attacks the knight, but it was already going somewhere. After Nxf7 it attacks your queen and your rook at once."

## The order

For someone rated 800 to 1000 on Chess.com. The data is our own count on Lichess rapid games between players rated 1200-1399, which is roughly the same strength ([conversion table](https://chessgoals.com/rating-comparison/), extended a little below its range). The order is what coaches agree on plus that data. No controlled study compares orders.

| | Fundamental | Question to ask | What the data shows | In the app |
|---|---|---|---|---|
| 1 | Piece safety | Can anything of mine be taken for free? | 1.45 newly hung pieces per game | `safety` |
| 2 | Counting exchanges | If everything is traded here, who gains? | 68.2% of winning captures taken | `trades` |
| 3 | The opponent's threat | What would they play if they could move again? | 18-20% of blunders allow a short tactic or mate | `threats` |
| 4 | Basic mates | Is the king attacked, stuck and beyond help? | 68.6% of mates in one played | `mates` |
| 5 | Two-move tactics | Can one move create two problems? | About 13% of blunders miss a gain of 2 or more points | `forks`, `chances` |
| 6 | Winning a won game | Which trade makes this simpler? | Only 65.3% win after being 3 points ahead | Not yet |
| 7 | Opening principles | Which piece has not joined the game? | 20.4% of blunders fall in moves 1-10 | Not yet |
| 8 | Clock use | Is this a "go" or a "stop" position? | 10.1% of losses after being 3 ahead are on time | Not yet |
| 9 | King and pawn endings | Can my king get there first? | Not measured | Not yet |

Two results to remember when choosing what comes next:

- **Winning won games is a bigger leak than openings.** In 47.3% of decisive games, the loser had been at least 3 points ahead.
- **"You moved too fast" is a weak diagnosis.** Very fast moves were 37.6% of all moves but only 20.1% of blunders. Say it only when a fast move was a blunder in a position that needed thought.

Memorised openings and deep strategy can wait. The Steps Method says even simple positional ideas [are aiming too high](https://www.stappenmethode.nl/en/step2.php) at this stage.

## The method

| Rule | Why | Confidence |
|---|---|---|
| Think first, engine second | Strong players analyse alone, then check. The coach of Gukesh says engines harm you ["if you don't know why something is a mistake"](https://chessmood.com/blog/vishnu-prasanna-coach-of-gukesh) | Good, but it is expert opinion |
| Review games instead of playing one more | In 44,213 players, deliberate practice gave 3.61 times more improvement per hour ([Southwick et al., 2026](https://www.psychologicalscience.org/journals/psychological-science/09567976261452568/)) | Observational. We read summaries, not the paper |
| At most three moments, short and concrete | A move that needs seven moves of calculation teaches little at this level | Our judgement |
| Each lesson returns after 1, 3, 7 and 21 days | Spaced practice works [in general](https://www.psychologicalscience.org/news/releases/which-study-strategies-make-the-grade.html). We found no controlled chess study | Low for chess: measure it |

Do not claim to offer "Gukesh's routine". No source describes one, and he did use a computer to play. His coach called the engine-free years "just an experiment".

## Explaining without inventing

`packages/coach/src/explain.ts` finds facts with ordinary code. The rules came from a first test on six positions:

- Asking "what if the opponent could move twice?" finds threats very well.
- Count material only after the captures have settled, and state it only when it agrees with the evaluation.
- With no concrete reason, say the difference is small. Never invent one.

**No language model writes chess facts.** A [2026 benchmark](https://arxiv.org/abs/2608.04240) found a leading model wrong in 22.0% of its chess claims without tools, and 9.2% with them. A beginner cannot spot those errors.

## Free material for later

- [Lichess puzzles](https://database.lichess.org/#puzzles): 6.2 million, tagged by theme, CC0.
- *Chess Fundamentals*, Capablanca, [1921 scan](https://archive.org/details/cu31924014756724). Avoid the Gutenberg text, which adds a 1934 preface.
- *Common Sense in Chess*, Lasker, [1910 scan](https://archive.org/details/commonsenseinche00laskrich).
- Lasker's seven-move game is the best single lesson we found, on safety, "free" material and threats at once: `1.e4 e5 2.Nf3 d6 3.Bc4 h6 4.Nc3 Bg4 5.Nxe5 Bxd1 6.Bxf7+ Ke7 7.Nd5#`.
