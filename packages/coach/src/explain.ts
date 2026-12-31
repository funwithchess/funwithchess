import type { Square } from "chess.js";
import { Chess, SQUARES } from "chess.js";
import type { Line } from "./engine/engine.ts";
import type { Color, Reason, Remedy } from "./moment.ts";
import { follow, material, other, play, targetsOf } from "./position.ts";

/** A player at this level can follow three moves of each side, not more. */
const VISIBLE_PLIES = 6;
const VISIBLE_MATE = 3;

function mateIn({ score }: Line): number | null {
  return score.kind === "mate" && score.value > 0 && score.value <= VISIBLE_MATE
    ? score.value
    : null;
}

/** What `color` gains with `line`, as something visible on the board. `paid` is what it gave up just before. */
function gain(fen: string, line: Line, color: Color, paid = 0): Reason | null {
  const mate = mateIn(line);
  if (mate !== null) {
    return { in: mate, kind: "mate" };
  }
  const outcome = follow(fen, line.moves, color, VISIBLE_PLIES);
  const [first, answer] = outcome.moves;
  if (!first || outcome.material === null || outcome.material - paid < 1) {
    return null;
  }
  const chess = new Chess(fen);
  chess.move(first);
  const targets = targetsOf(chess, first.to, color);
  if (targets.length >= 2) {
    return {
      by: { piece: first.piece, square: first.to },
      kind: "fork",
      targets: targets.slice(0, 2),
    };
  }
  if (first.captured) {
    const lost = { piece: first.captured, square: first.to };
    const recaptured = answer?.to === first.to && answer.captured !== undefined;
    return { kind: recaptured || paid > 0 ? "trade" : "loose", lost };
  }
  return null;
}

/** Why the played move was wrong, or `null` when there is no concrete reason to show. */
export function findReason(input: {
  after: string;
  before: string;
  best: Line;
  color: Color;
  reply: Line | undefined;
}): Reason | null {
  const { after, before, best, color, reply } = input;
  const taken = material(new Chess(after), color) - material(new Chess(before), color);
  const punished = reply ? gain(after, reply, other(color), taken) : null;
  if (punished) {
    return punished;
  }
  const missed = gain(before, best, color);
  if (missed?.kind === "mate") {
    return { in: missed.in, kind: "missed-mate" };
  }
  return missed?.kind === "loose" ? { kind: "missed-win", won: missed.lost } : null;
}

/** Whether the opponent already threatened `replyUci` before the mistake. */
export function wasThreat(passed: string, threat: Line, replyUci: string, color: Color): boolean {
  return threat.moves[0] === replyUci && gain(passed, threat, other(color)) !== null;
}

function squareOf(uci: string): Square {
  const square = SQUARES.find((candidate) => candidate === uci.slice(2, 4));
  if (!square) {
    throw new Error(`Not a move: ${uci}`);
  }
  return square;
}

/** What the better move does, checked on the board and not guessed. */
export function findRemedy(fen: string, bestUci: string, replyUci: string | null): Remedy {
  const before = new Chess(fen);
  const after = new Chess(fen);
  const move = play(after, bestUci);
  if (after.isCheckmate()) {
    return { kind: "mates" };
  }
  if (move.captured) {
    return { kind: "captures", piece: move.captured };
  }
  if (!replyUci) {
    return { kind: "other" };
  }
  const target = squareOf(replyUci);
  if (move.from === target) {
    return { kind: "moves-away", piece: move.piece };
  }
  if (before.get(target)?.color !== move.color) {
    return { kind: "other" };
  }
  const had = new Set(before.attackers(target, move.color));
  for (const square of after.attackers(target, move.color)) {
    const piece = after.get(square);
    if (piece && piece.type !== "k" && !had.has(square)) {
      return { kind: "defends", square: target, with: { piece: piece.type, square } };
    }
  }
  return { kind: "other" };
}
