import { Chess } from "chess.js";
import type { Accuracy } from "./accuracy.ts";
import { accuracyOf } from "./accuracy.ts";
import type { Engine, Limits, Line } from "./engine/engine.ts";
import { winChance } from "./engine/engine.ts";
import { findReason, findRemedy, wasThreat } from "./explain.ts";
import type { Game, Ply } from "./game.ts";
import type { Color, Moment, Topic } from "./moment.ts";
import { topicOf } from "./moment.ts";
import { finalScore, passTurn, toMove } from "./position.ts";

/** Bump it when a change here can alter the lessons, so stored reviews are redone. */
export const REVIEW_VERSION = 1;

const QUICK: Limits = { lines: 1, nodes: 60_000 };
const DEEP: Limits = { lines: 3, nodes: 400_000 };
const REPLY: Limits = { lines: 1, nodes: 400_000 };

const RULES = {
  /** Close enough to the best move to count as right. */
  accepted: 5,
  candidates: 6,
  /** The game was already lost below this, or still won above it. */
  decidedAbove: 85,
  decidedBelow: 20,
  drop: 12,
  focusBonus: 25,
  moments: 3,
};

export interface Review {
  /** `null` for a game set up from another position. */
  accuracy: Accuracy | null;
  moments: Array<Moment>;
  /** Chance of winning after each half move, for the reviewed player. */
  winChances: Array<number>;
}

export interface ReviewOptions {
  color: Color;
  /** The topic the player gets wrong most often. */
  focus?: Topic;
  onProgress?: (done: number, total: number) => void;
}

async function chanceFor(engine: Engine, fen: string, color: Color): Promise<number> {
  const over = finalScore(fen);
  const [line] = over ? [] : await engine.analyse(fen, QUICK);
  const score = over ?? line?.score;
  if (!score) {
    throw new Error("Stockfish gave no answer");
  }
  const chance = winChance(score);
  return new Chess(fen).turn() === color ? chance : 100 - chance;
}

function isOpen(before: number, after: number): boolean {
  return before >= RULES.decidedBelow && after <= RULES.decidedAbove;
}

async function study(engine: Engine, game: Game, index: number): Promise<Moment | null> {
  const ply = game.plies[index];
  if (!ply) {
    return null;
  }
  const passed = passTurn(ply.before);
  const [options, replies, threats] = await Promise.all([
    engine.analyse(ply.before, DEEP),
    finalScore(ply.after) ? [] : engine.analyse(ply.after, REPLY),
    passed ? engine.analyse(passed, REPLY) : [],
  ]);
  const [best] = options;
  const bestUci = best?.moves[0];
  if (!best || !bestUci || bestUci === ply.uci) {
    return null;
  }
  const [reply] = replies;
  const winBefore = winChance(best.score);
  const winAfter = 100 - winChance(reply?.score ?? finalScore(ply.after) ?? best.score);
  if (winBefore - winAfter < RULES.drop || !isOpen(winBefore, winAfter)) {
    return null;
  }
  const { after, before, color } = ply;
  const reason = findReason({ after, before, best, color, reply });
  return (
    reason &&
    build({
      best,
      bestUci,
      game,
      index,
      options,
      passed,
      ply,
      reason,
      reply,
      threats,
      winAfter,
      winBefore,
    })
  );
}

function build(found: {
  best: Line;
  bestUci: string;
  game: Game;
  index: number;
  options: Array<Line>;
  passed: string | null;
  ply: Ply;
  reason: Moment["reason"];
  reply: Line | undefined;
  threats: Array<Line>;
  winAfter: number;
  winBefore: number;
}): Moment {
  const {
    bestUci,
    game,
    index,
    options,
    passed,
    ply,
    reason,
    reply,
    threats,
    winAfter,
    winBefore,
  } = found;
  const replyUci = reply?.moves[0] ?? null;
  const [threat] = threats;
  const previous = game.plies[index - 1];
  const accepted = options
    .filter(({ moves, score }) => moves[0] && winBefore - winChance(score) <= RULES.accepted)
    .flatMap(({ moves }) => (moves[0] ? [toMove(ply.before, moves[0])] : []));
  return {
    accepted,
    best: toMove(ply.before, bestUci),
    color: ply.color,
    fen: ply.before,
    moveNumber: Math.floor(index / 2) + 1,
    played: { san: ply.san, uci: ply.uci },
    previous: previous ? { san: previous.san, uci: previous.uci } : null,
    reason,
    remedy: findRemedy(ply.before, bestUci, replyUci),
    reply: replyUci ? toMove(ply.after, replyUci) : null,
    threatened: Boolean(
      passed && threat && replyUci && wasThreat(passed, threat, replyUci, ply.color),
    ),
    winAfter,
    winBefore,
  };
}

/** Finds at most three mistakes worth learning from. An empty list is a good game. */
export async function reviewGame(
  engine: Engine,
  game: Game,
  options: ReviewOptions,
): Promise<Review> {
  const { color, focus, onProgress } = options;
  const [first] = game.plies;
  if (!first) {
    return { accuracy: null, moments: [], winChances: [] };
  }
  const fens = [first.before, ...game.plies.map(({ after }) => after)];
  let done = 0;
  const chances = await Promise.all(
    fens.map(async (fen) => {
      const chance = await chanceFor(engine, fen, color);
      done += 1;
      onProgress?.(done, fens.length);
      return chance;
    }),
  );
  const dropAt = (index: number): number => (chances[index] ?? 0) - (chances[index + 1] ?? 0);
  const candidates = game.plies
    .flatMap((ply, index) => (ply.color === color ? [index] : []))
    .filter((i) => dropAt(i) >= RULES.drop && isOpen(chances[i] ?? 0, chances[i + 1] ?? 0))
    .sort((a, b) => dropAt(b) - dropAt(a))
    .slice(0, RULES.candidates);
  const studied = await Promise.all(candidates.map((index) => study(engine, game, index)));
  const worth = (moment: Moment): number =>
    moment.winBefore - moment.winAfter + (topicOf(moment) === focus ? RULES.focusBonus : 0);
  const moments = studied
    .filter((moment) => moment !== null)
    .sort((a, b) => worth(b) - worth(a))
    .slice(0, RULES.moments)
    .sort((a, b) => a.moveNumber - b.moveNumber);
  const forWhite = color === "w" ? chances : chances.map((chance) => 100 - chance);
  const accuracy = first.color === "w" ? accuracyOf(forWhite) : null;
  return { accuracy, moments, winChances: chances.slice(1) };
}
