# Interface study: from Chesskit to Fun with Chess

What Chesskit's screens do today, what we replace, why, and how we will find out in production whether it works. Designs: [Figma, page "Telas (Português)"](https://www.figma.com/design/C1Wj6L2U7zhSaSFxTpFfI7/Chess-for-fun?node-id=15-1868).

Based on the live site on 30 Dec 2026, one analysed game, and the source code.

## The rule

**One question per screen, one main button, and the engine speaks last.** Everything else is one click away, never deleted.

"Catching attention" here means guiding the eye to the thing worth learning. It does not mean keeping people in the app longer.

## What Chesskit shows today

| Moment | Today | Problem |
|---|---|---|
| First visit | An empty board, three grey loading bars, "Load game" and a disabled "Analyze" | Nothing says what the app does or what to do first |
| Loading a game | A dialog with a "Game origin" menu, then a username, then a list | Works, but it is hidden behind a button and uses technical words (PGN, origin) |
| While analysing | A progress bar | Waiting time is wasted |
| After analysis | Evaluation bar, graph, accuracy, game rating, best move, opening, three engine lines, move list, move categories for both players and seven tools, all at once | Everything has the same weight, so nothing says "learn this" |
| Playing the engine | A settings dialog, then the board | Clean already; it has no learning goal |

## What we change

| Screen | Replaces | Decision |
|---|---|---|
| Primeira visita | Empty board | Site, username, one button. The board beside it shows a real example of an explained mistake |
| Escolha da partida | "Load game" dialog | Three recent games, the latest suggested. Only result, length and date |
| Analisando | Progress bar | Asks "where did the game turn?" while the engine works |
| Resumo da partida | The full analysis panel | One sentence, one graph, at most three moments |
| Detalhes da partida | The same panel | Moves, accuracy and engine lines in tabs, one at a time |
| Jogando | Play page | Board, clock and one habit question. No evaluation during the game |
| Por quê | "X is the best move" | The explanation, plus "Did this help?" |

Removed from the first view: evaluation bar, game rating, opening name, move categories, engine lines, and the copy, save and flip tools. They belong in details or a menu.

## Why: the evidence

| Principle | Evidence | Where we use it |
|---|---|---|
| **Remove what does not teach** (coherence) | Median effect 0.86 across Mayer's experiments ([summary](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf)) | Resumo instead of the full panel |
| **Point at what matters** (signaling) | Median 0.70, same source | Only studied squares and moves are coloured |
| **Keep words beside the picture** (spatial contiguity) | Median 0.82, same source | Explanation always next to the board |
| **Small steps** (segmenting) | Small to medium effect over 56 investigations ([meta-analysis](https://www.doi.org/10.1007/S10648-018-9456-4)) | Pense, Tente, Por quê, Lição |
| **Limited working memory** | About 3 to 5 chunks in adults ([Cowan](https://pmc.ncbi.nlm.nih.gov/articles/PMC2864034)) | At most three moments per game |
| **Guess before the answer** (pretesting) | Moderate effect, g = 0.54, on the material that was guessed; I could not confirm the figure for other material ([meta-analysis](https://doi.org/10.3758/s13423-023-02353-8), [related study](https://pubmed.ncbi.nlm.nih.gov/33793291/)) | Analisando, Pense, Tente |
| **Test yourself, spaced out** | The two techniques rated "high utility" out of ten ([Dunlosky et al.](https://www.psychologicalscience.org/news/releases/which-study-strategies-make-the-grade.html)) | Cards after 1, 3, 7 and 21 days |
| **Explain it yourself** | Rated "moderate" in the same review | Lição |
| **Careful with rewards** | Gamification has a small positive effect on intrinsic motivation ([meta-analysis](https://link.springer.com/article/10.1007/s11423-023-10337-7)) | The rival loses health for learning, never for time spent |

Limits:

- These studies come from classrooms and labs, not chess apps. They are good starting guesses, not proof.
- Mayer's numbers come largely from his own group's experiments. A broader analysis of his research found a smaller average effect, g = 0.37 ([source](https://par.nsf.gov/biblio/10637927)).
- I read search summaries of these papers, not the full texts.
- The choice of one question per screen, and three moments, is my design judgement based on them.

## Learning from production

### What to measure

**Main number: mistakes that stop coming back.** Of the cards a player failed, how many do they solve seven days later, without help?

Then, in order:

1. **Transfer:** pieces lost to one-move threats per real game, before and after 20 reviewed games.
2. **First lesson:** share of new visitors who reach their first Por quê, and how long it takes.
3. **Completed reviews:** share of started reviews that end with a saved lesson.
4. **Explanation quality:** share marked "Não entendi" or "Está errada", by type of explanation.

Do not optimise time in app, number of sessions or streak length. They can rise while learning does not.

### Events

| Event | Details sent |
|---|---|
| `onboarding_started`, `games_found`, `game_chosen` | site, number of games, suggested game or not |
| `analysis_finished` | seconds, moves |
| `turning_point_guessed` | guess, correct or not |
| `moment_opened`, `threat_answered`, `move_tried` | fundamental, correct or not, hint used, seconds |
| `why_viewed`, `why_feedback` | explanation type, helped / not understood / wrong |
| `takeaway_saved` | length only, never the text |
| `card_answered` | day 1, 3, 7 or 21, correct or not |
| `details_opened` | tab |

Chesskit already has a small function for this (`logAnalyticsEvent` in `src/lib/firebase.ts`) used for two events. We chose Umami later: see [analytics.md](analytics.md).

### Privacy

- Ask for consent before sending anything, and work fully without it (LGPD and GDPR).
- Never send usernames, opponents, full games or takeaway text.
- "Está errada" may attach the board position, only if the player agrees. That is the most useful report we can get.

### Questions to test first

| Question | Change if |
|---|---|
| Is Resumo too empty? | More than half of players open details on every game |
| Does guessing during analysis help or annoy? | Many choose "Não sei" or leave there |
| Are three moments too many? | The third is usually abandoned |
| Do people understand the explanations? | "Não entendi" is above 15% for any type |

The thresholds are starting points to adjust with real data. With few users, A/B tests will not give reliable answers: watch five people use it and read the feedback first.

## Update: direction B + C

Chosen after comparing three layouts. Prototype: [Figma, page "Protótipo"](https://www.figma.com/design/C1Wj6L2U7zhSaSFxTpFfI7/Chess-for-fun?node-id=21-1152). Where this section and the text above disagree, this section wins.

- **Browsing (B):** narrow dark rail, large board, panel fixed on the right. Four places: Início, Jogar, Histórico, Mestres.
- **Learning (C):** the rail disappears; only the board, the panel and a close button stay.
- **Início:** recent games arrive on their own. Each row shows result, date and one move mark. This replaces "Escolha da partida", "Resumo" and the separate "Analisar" page.
- **Histórico:** replaces "Revisar". Lessons from past games, when each comes back, and the mistake that repeats most.
- **Removed:** numbered steps, moment counters, the rival's health bar, streaks and overdue counts.
- **Move marks:** the traditional symbols (!!, !, star, ?!, ?, ??), always symbol and colour together. Moves use piece drawings instead of letters.
- **States:** loading, no new games, connection failed, lesson saved. Each one is a single board square with one of the app's own pieces, no scene or background. Two earlier trials, 3D and ink scenes, were too heavy.
- **Loading:** the game board is removed while games load, so nothing looks frozen. A knight tours the 8 outer squares of a 3x3 board in a closed loop. After 8 seconds the text says it is slow and offers "Colar uma partida". With reduced motion the knight changes square without jumping.

## Onboarding, profile and feedback

The app speaks Portuguese, English and Spanish; the designs are in Portuguese. The Figma file has two pages: "Protótipo" and "Design System".

- **First visit:** landing (username field) > loading > first lesson > login > Início. The person sees a lesson from their own game before creating an account.
- **Login:** asked when saving the first lesson. Google, GitHub or a 6-digit code by email, plus "Continuar sem conta", which keeps data in that browser only. No Lichess login, no password. Never ask for a Chess.com password.
- **First steps:** a card at the top of the Início panel with three items. It can be closed, has no percentage, and the first item is already done.
- **Profile:** anonymous nickname and a chess piece as avatar, what the person already knows, connected account, privacy.
- **Ranking:** off by default and anonymous. Counts lessons remembered this week among players of a similar level, not rating. Restarts on Monday, and people can leave.
- **Feedback:** in the rail, opens over the current screen. Idea, problem or praise, a short text, anonymous by default.
- **References (Mobbin):** [Circle, checklist that can be closed](https://mobbin.com/screens/509ed183-a8b9-4613-a2a4-0164192e5aba), [Contra, ranking with opt out](https://mobbin.com/screens/18b0e8b5-1310-4fc2-9bf4-49dee5da1810), [Cal.com, ranking with invented names](https://mobbin.com/screens/20f448f7-20dc-45bc-bd80-37a9cae6da28), [Pi, feedback in the sidebar](https://mobbin.com/screens/1a41cc4a-51ab-42c7-bc04-90b039e06542).
- **Jogar:** choose a master, a level and a colour. No clock, because this is a calm place. The computer's opinion only appears after the game.
- **Mestres:** only the topics the engine can really teach. No list of famous games until we have the real moves.
- **Settings:** there is no separate page. Everything is in Perfil.
- **Game list:** time control, number of moves, start time and the opponent's country, as in Chess.com's history.

### Update: after using it

What changed once the app was used every day. This wins over everything above.

- **Análise is a place again.** Any game of any player, or a pasted one: every move, its mark, the graph, the three best continuations, and the freedom to try another move. Início still leads to one lesson.
- **Histórico is now "Revisão".** The page is about what comes back, not about what is past.
- **Coordinates, whose turn it is and the advantage bar** are on the lesson too. We had removed the bar as noise, but a beginner uses it to see that a move made things better or worse. There is still none while playing a coach.
- **First steps** moved to a small card at the side, with "Pular". Nobody needs it twice.
- **Início shows three facts:** the rating of the last 30 days, the days played this week and the moves remembered. None of them can be lost by staying away.
- **The year** in Perfil shows the days with chess. It counts days, never days in a row.
- **Ranking** now shows everyone who joined, with "Seu nível" as an option. Arrows compare with 24 hours ago, and the page refreshes every 5 minutes. It is still optional, anonymous and about lessons, not rating.
- **Accuracy** of both players is in the game list. Chess.com's number is used when it exists, so the two sites agree.

### Login rules

- **Google button:** follows [Google's branding rules](https://developers.google.com/identity/branding-guidelines): white, #747775 border, official "G" file, Google Sans Medium. Never in our marigold. The Figma file uses Google Sans Flex because Google Sans is not available there.
- **Email code:** typing the code also confirms the email, so there is no separate confirmation step. 6 digits, valid for 10 minutes, single use, 5 attempts per code, 30 s before resending. A new code cancels the old one and does not reset the failed-attempt count.
- **In code:** one input with `autocomplete="one-time-code"` and `inputmode="numeric"`; accept paste; submit on the sixth digit. Give the same reply whether or not the email has an account.
- **Known limit:** [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html) does not accept email codes as an authentication factor. Accepted here because the app holds no payments or sensitive data. Offer passkeys later as an option.

### Reasons to come back (proposal, not approved)

- **Lance do dia:** one position from the person's own games, about one minute, then done.
- **Você viu:** shows the move played in the game next to today's correct move.
- **Achado:** sometimes opens with a good move the person played. Never announced in advance.
- **Week count:** "3 dias nesta semana". Never resets on a missed day and never shows a loss.
- **Not used:** streaks that break, lives, guilt messages, random prizes.
