import { Chess } from "chess.js";
import type { Accuracy } from "./accuracy.ts";
import { accuracyOf } from "./accuracy.ts";
import type { Engine, Limits, Line, Score } from "./engine/engine.ts";
import { winChance } from "./engine/engine.ts";
import type { Game, Ply } from "./game.ts";
import { finalScore, play } from "./position.ts";

const LIMITS: Limits = { lines: 3, nodes: 200_000 };
const SHOWN_MOVES = 8;

/** Winning chance lost, in points out of 100. The same steps Lichess uses. */
const LOST = { blunder: 15, inaccuracy: 5, mistake: 10 };
/** How much worse every other move must be for the best one to be hard to find. */
const ONLY_MOVE = 15;

export type Grade = "best" | "blunder" | "good" | "great" | "inaccuracy" | "mistake";

/** One continuation in written moves, scored for White. */
export interface Variation {
  san: Array<string>;
  score: Score;
  uci: string;
}

export interface Position {
  /** The best continuations from here, best first. Empty when the game is over. */
  lines: Array<Variation>;
  /** For White. */
  score: Score;
  whiteChance: number;
}

export interface Analysis {
  accuracy: Accuracy;
  /** One for each move. */
  grades: Array<Grade>;
  /** One for each move and one before the first. */
  positions: Array<Position>;
}

const flip = ({ kind, value }: Score): Score => ({ kind, value: -value });

function written(fen: string, moves: Array<string>): Array<string> {
  const chess = new Chess(fen);
  return moves.slice(0, SHOWN_MOVES).map((uci) => play(chess, uci).san);
}

/** What the engine thinks of one position. */
export async function analysePosition(engine: Engine, fen: string): Promise<Position> {
  const isWhite = new Chess(fen).turn() === "w";
  const forWhite = (score: Score): Score => (isWhite ? score : flip(score));
  const over = finalScore(fen);
  const lines = over ? [] : await engine.analyse(fen, LIMITS);
  const score = over ?? lines[0]?.score;
  if (!score) {
    throw new Error("Stockfish gave no answer");
  }
  const chance = winChance(score);
  return {
    lines: lines.flatMap((line: Line) => {
      const [uci] = line.moves;
      return uci ? [{ san: written(fen, line.moves), score: forWhite(line.score), uci }] : [];
    }),
    score: forWhite(score),
    whiteChance: isWhite ? chance : 100 - chance,
  };
}

function grade(ply: Ply, before: Position, after: Position, previous: Ply | undefined): Grade {
  const mine = (whiteChance: number): number =>
    ply.color === "w" ? whiteChance : 100 - whiteChance;
  const lost = mine(before.whiteChance) - mine(after.whiteChance);
  const [best, second] = before.lines;
  if (best?.uci === ply.uci) {
    const isRecapture = previous?.uci.slice(2, 4) === ply.uci.slice(2, 4);
    const forWhite = second ? winChance(second.score) : before.whiteChance;
    const isOnlyMove = mine(before.whiteChance) - mine(forWhite) >= ONLY_MOVE;
    return isOnlyMove && !isRecapture ? "great" : "best";
  }
  if (lost >= LOST.blunder) {
    return "blunder";
  }
  if (lost >= LOST.mistake) {
    return "mistake";
  }
  return lost >= LOST.inaccuracy ? "inaccuracy" : "good";
}

/** Looks at every move of both sides. The short lessons come from `reviewGame`. */
export async function analyseGame(
  engine: Engine,
  { plies }: Game,
  onProgress?: (done: number, total: number) => void,
): Promise<Analysis> {
  const [first] = plies;
  if (!first) {
    throw new Error("The game has no moves");
  }
  const fens = [first.before, ...plies.map(({ after }) => after)];
  let done = 0;
  const positions = await Promise.all(
    fens.map(async (fen) => {
      const position = await analysePosition(engine, fen);
      done += 1;
      onProgress?.(done, fens.length);
      return position;
    }),
  );
  const chances = positions.map(({ whiteChance }) => whiteChance);
  // A game set up with Black to move has no first move by White, so the sides are swapped.
  const swapped = first.color === "b" ? accuracyOf(chances.map((chance) => 100 - chance)) : null;
  return {
    accuracy: swapped ? { b: swapped.w, w: swapped.b } : accuracyOf(chances),
    grades: plies.flatMap((ply, i) => {
      const [before, after] = positions.slice(i, i + 2);
      return before && after ? [grade(ply, before, after, plies[i - 1])] : [];
    }),
    positions,
  };
}
