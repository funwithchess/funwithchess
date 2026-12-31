# Design

How Fun with Chess should look, move and speak. Read it before adding a screen, a component or an asset.

- **Status:** describes version B ("Protótipo B · Neutro"), the current favourite. Version A stays in Figma until users compare the two.
- **Design source:** [Figma file](https://www.figma.com/design/C1Wj6L2U7zhSaSFxTpFfI7/), pages "Design System" and "Protótipo B · Neutro".
- **Drawings and motion:** `packages/ui/src/drawings` and `packages/ui/src/motion`. Figma holds the still drawings; the movement lives in code.
- **Evidence and decisions:** [interface](docs/interface-study.md), [teaching](docs/teaching.md) and [coaches](docs/coaches.md).

## Who it is for

People who play online for fun, around 800 to 1000 rating, with a few minutes a day. They want to understand one mistake, not read an engine report. If a screen would suit a professional better than them, it is wrong.

## Principles

When two of these conflict, the higher one wins.

1. **Simple.** One question per screen, one main button. If something can be removed without losing the lesson, remove it.
2. **Calm.** No pressure to come back. No breaking streaks, overdue counts, lives, guilt or progress percentages.
3. **Clear by meaning.** Colour, movement and symbols each say something. If they say nothing, they go.
4. **Fast.** Something useful appears at once. Animation never makes a person wait.
5. **Fun.** Small details reward attention: a pawn that hops, a tower that sleeps. Fun lives in the details, never in extra elements.
6. **Unique.** Everything comes from the world of chess: pieces, squares, clock, masters. Avoid art that would fit any other app.

The immersion we borrow from Disney is about care: every state, even an error, belongs to the same world.

## Colour

**Grey is the frame. Colour is the message.** Too many colours made the app noisy, and too few hid what players already know how to read. The rule between the two: colour only what has a meaning.

### Interface

| Colour | Token | Use | Never |
|---|---|---|---|
| Greys and ink | `color/bg/*`, `color/text/*`, `color/border/*` | Page, panels, text, resting icons, portraits | |
| Marigold `#F2A71B` | `color/accent/default` | Main button, active place in the menu, selected icon, something in progress | Decoration, or two main buttons on one screen |
| Green `#1B7A43` | `color/success/default` | A right answer, a lesson saved, a message sent | "Continue" or ordinary buttons |
| Red `#C9342B` | `color/danger/default` | Something failed or a field is wrong | Losing a game, or missing a day |

Text on marigold is ink. Text on green and red is white.

**Days with chess** are the one place where marigold has steps: a little, more, a lot. An empty day is grey, never red.

### Dark mode

It follows the device. In Perfil, a person can choose Claro or Escuro. Every token in `styles.css` has both values, so a screen that uses tokens needs no extra work.

- **Layers get lighter as they come closer:** menu, page, card, hover. The opposite of a shadow.
- **Meaning keeps its colour.** Marigold is the same. Green and red have a lighter version for text; the filled button does not change.
- **The board only dims a little.** Pieces, marks and dots keep their colours.
- **A black piece outside the board sits on a light tile.** Never turn it white: its colour says which side the person played.
- **A selected tab inverts:** light with dark text.
- **Portraits keep their light background.**
- Use `dark:` only for what a token cannot say.

### Board

Players know these colours from other chess sites, so we keep them.

| Meaning | Colour |
|---|---|
| Last move | Soft marigold tint |
| Piece picked up | Strong marigold |
| Square it can go to | Ink dot |
| Piece in danger | Red tint and red border |
| Best move | Green tint |
| Almost right | Orange tint |

### Reading the board

A beginner should never have to guess what the board says.

- **Letters and numbers** are on every board, inside the squares of the edge. Lessons talk about "f7", so f7 must be easy to find.
- **Whose turn it is** is written above the board: "Brancas jogam", with a king of that colour. When it is the person, it adds "sua vez".
- **The advantage bar** stands beside the board in lessons and in Análise. The person's side is at the bottom, so more of their colour is good. In a lesson the number is a chance ("81%"), never pawns or centipawns.
- **No bar while playing a coach.** It would give the answer away. It appears after the game.

### Move marks

Always symbol and colour together, so the mark works without colour vision.

| Mark | Meaning | Token | Value |
|---|---|---|---|
| `!!` | Lance brilhante | `color/mark/brilliant` | `#0F9D8A` |
| `!` | Ótimo lance | `color/mark/great` | `#2F7FD1` |
| `★` | Melhor lance | `color/mark/best` | `#1B7A43` |
| `?!` | Imprecisão | `color/mark/inaccuracy` | `#F2BE1F`, ink symbol |
| `?` | Erro | `color/mark/mistake` | `#D9661F` |
| `??` | Erro grave | `color/mark/blunder` | `#C9342B` |

Use tokens, never raw values. A new colour needs a new meaning first.

## Type and space

One family: **Schibsted Grotesk**. The Google button is the only exception, because of Google's branding rules.

| Style | Size / line | Weight |
|---|---|---|
| Display | 56 / 60 | Bold, landing only |
| Title | 36 / 42 | Bold |
| Heading | 22 / 28 | Bold |
| Body large | 18 / 28 | Regular |
| Body, Body strong | 16 / 24 | Regular, SemiBold |
| Label, Caption | 14 / 20 | SemiBold, Regular |

- **Space:** 4, 8, 12, 16, 24, 32, 48.
- **Radius:** 4, 8, 16.
- **Touch targets:** at least 44 px. Main buttons are 48 px or taller.
- Separate with space first, then a background, then a line.

## Layout

- **Browsing:** dark rail, content, and a panel on the right when there is a board. On phones the rail moves to the bottom.
- **Learning:** the rail disappears. Only the board, the panel and a close button stay.
- **The board is the hero.** The explanation sits beside it, never on top of it.
- One main button per screen. A second action is always a white button.

## Components

- **Buttons** have a thick lower edge and sink when pressed. They feel like an object, without 3D effects.
- **Rows and cards** are white on the grey page, with no border at rest.
- **The menu** has five places: Início, Jogar, Análise, Revisão and Mestres. Feedback and Perfil sit at the end. On phones, Feedback moves into Perfil, because more than six items do not fit.
- **Labels under menu icons** are always visible. An icon alone is never enough.
- **Reuse before creating.** If a component nearly fits, extend it.

Every interactive component needs all of these:

| State | What changes |
|---|---|
| Hover | Slightly lighter, or an ink outline. Its icon plays once |
| Pressed | Sinks to the page |
| Keyboard focus | 3 px ink outline with a 3 px gap |
| Disabled | Faded, no lower edge |

Hover is a bonus. Nothing may depend on it, because phones do not have it.

## Icons and scenes

Our own set, in one style: flat layers, a main tone and a darker tone on the right side, white details, rounded corners, no outlines or gradients.

| | Icons | Scenes |
|---|---|---|
| Grid | 48 × 48 | 96 × 96 |
| Use | Menu, choices, small rewards | Loading, empty and error screens |
| Colours | Two greys. Marigold when active; `acerto` is always green | Greys and ink, plus **one** colour with a meaning |
| Files | `drawings/icons` | `drawings/scenes` |
| Movement | `motion/icon-recipes.ts` | `motion/scene-recipes.ts` |

- Mix a chess object with the meaning of the page: an unfinished game is a fallen king.
- Name each moving part with `data-part`, so it can be animated alone.
- Small line icons are still fine inside buttons and rows.
- **Tried and rejected:** pixel art, 3D renders, ink illustrations, childish mascots.

## Motion

Movement explains what happened. It is not a background.

- **Order:** prepare, act, settle. A piece squashes before it jumps and lands with weight.
- **Time:** feedback to a tap under 200 ms; icons up to about 1 s; a celebration up to about 3 s, and never blocking the next tap.
- **Loading repeats.** Empty and error scenes play once, then again only on hover.
- **One thing moves at a time.** In an error, first show what broke, then the red mark.
- **Reduced motion:** every animation has a good still frame and nothing is lost.

## Page states

A page is not finished until it has all four.

| State | It must | Example |
|---|---|---|
| Loading | Say what is happening. After 8 seconds, admit the delay and offer another way | "Buscando suas partidas" |
| Empty | Say what will live here and how to start | "Sua primeira lição vai ficar aqui" |
| Error | Say what failed and what is safe, and offer a way out | "O histórico não abriu. Suas lições continuam guardadas." |
| Ready | Answer one question | |

Each one has a scene, one title, one sentence and at most two buttons. Only write that something is safe if the code guarantees it. If a state cannot happen, skip it: the feedback form has no empty state.

## Success

- Green panel, a large medal and a short phrase: "Muito bem!", "Obrigado!".
- The size of the party follows the size of the achievement. A sent message gets a stamp. A bigger achievement may get the pawn's promotion.
- A wrong try is "Quase!" in orange, with a hint and another chance. Never "Errado".

## Voice

The app speaks Brazilian Portuguese, English and neutral Latin American Spanish. Translate the idea, not the words, and look at the screen: a sentence can be a third longer in another language.

- Short sentences and everyday words. Write "O histórico não abriu", not "Falha ao carregar dados".
- Buttons say what they do: "Guardar lição", not "OK".
- Explain the reason in terms of the board: "Agora a torre e o rei defendem f7".
- No PGN, centipawns or engine terms on the first view. Análise is where people go to see the numbers.
- Never blame, hurry or compare the person.

**Coaches** are fictional characters. Lasker, Morphy, Capablanca and Menchik are always shown as "Personagem fictício inspirado em …". Never put words in the mouth of the real person. One coach speaks at a time.

## Accessibility

- Text contrast of at least 4.5:1, and 3:1 for large text, icons and marks.
- Never use colour alone: add a symbol, a shape or a word.
- Everything works with the keyboard, and focus is always visible.
- Loading uses `role="status"`, errors use `role="alert"`, and scenes are hidden from screen readers.
- Check at 1280, 390 and 360 px wide, with nothing cut off.

## Before you call it done

- [ ] Can I say the screen's one question in a sentence?
- [ ] Is there only one marigold button?
- [ ] Does every colour on it have a meaning from this document?
- [ ] What else can I remove?
- [ ] Do loading, empty, error, hover, pressed and focus exist?
- [ ] Does it work on a phone, by keyboard, with reduced motion and in dark mode?
- [ ] Would a player rated 800 understand every word?
- [ ] Is there one small detail that makes someone smile?

## Known gaps

- "Mestres" and "Jogando" in Figma still use the old top menu. The code is newer: follow it.
- The prototype and Figma differ in small ways. The prototype uses 12 and 14 px corners and a hover that lifts the button. Until they are aligned, Figma wins for size and colour, and the prototype wins for movement.
- Row, card and piece hovers exist only in the prototype.
- The lighter icon grey `#8B909B` has 2.9:1 contrast on the grey page, just under our 3:1 rule. Icons there always need a label, or a darker grey.
- Version B is a preference, not a tested result. Ask users to do the same task in A and B before removing A.
- Dark mode and the open-step icon exist only in the code, not in Figma.

## Changing this document

If a design needs to break a rule, change the rule here in the same commit and say why. If nobody can explain a rule any more, delete it.
