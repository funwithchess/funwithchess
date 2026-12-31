import type { Move, Square } from "chess.js";
import { Chess } from "chess.js";
import type { Score } from "./engine/engine.ts";
import type { Color, Piece, Placed } from "./moment.ts";

export const VALUE: Record<Piece, number> = { b: 3, k: 0, n: 3, p: 1, q: 9, r: 5 };

export function other(color: Color): Color {
  return color === "w" ? "b" : "w";
}

export function play(chess: Chess, uci: string): Move {
  return chess.move({
    from: uci.slice(0, 2),
    promotion: uci.slice(4) || undefined,
    to: uci.slice(2, 4),
  });
}

/** The score of a finished game for the side to move, or `null` while it goes on. */
export function finalScore(fen: string): Score | null {
  const chess = new Chess(fen);
  if (chess.isCheckmate()) {
    return { kind: "mate", value: -1 };
  }
  return chess.isGameOver() ? { kind: "cp", value: 0 } : null;
}

export function toMove(fen: string, uci: string): { san: string; uci: string } {
  return { san: play(new Chess(fen), uci).san, uci };
}

export function material(chess: Chess, color: Color): number {
  let total = 0;
  for (const piece of chess.board().flat()) {
    if (piece) {
      total += piece.color === color ? VALUE[piece.type] : -VALUE[piece.type];
    }
  }
  return total;
}

/** The same position with the other side to move, or `null` when that is not legal. */
export function passTurn(fen: string): string | null {
  const chess = new Chess(fen);
  if (chess.inCheck()) {
    return null;
  }
  const [board, turn, castling, , half, full] = fen.split(" ");
  return [board, turn === "w" ? "b" : "w", castling, "-", half, full].join(" ");
}

export interface Outcome {
  mate: boolean;
  /** Material change for `color` once the captures settle, or `null` if they never do. */
  material: number | null;
  moves: Array<Move>;
}

/** How far a chain of captures may run past the visible moves before it settles. */
const SETTLE_PLIES = 8;

/** Plays a line and counts material only at a quiet point, never in the middle of a trade. */
export function follow(
  fen: string,
  line: ReadonlyArray<string>,
  color: Color,
  limit: number,
): Outcome {
  const chess = new Chess(fen);
  const start = material(chess, color);
  const moves: Array<Move> = [];
  const balance: Array<number> = [];
  for (const uci of line.slice(0, limit + SETTLE_PLIES)) {
    moves.push(play(chess, uci));
    balance.push(material(chess, color) - start);
  }
  if (chess.isCheckmate()) {
    return { mate: true, material: balance.at(-1) ?? 0, moves };
  }
  const forcing = moves.map(
    (move) => move.isCapture() || move.isPromotion() || /[+#]/.test(move.san),
  );
  const quiet = forcing.flatMap((isForcing, i) =>
    !isForcing && forcing[i + 1] === false ? [i] : [],
  );
  const settled = quiet.findLast((i) => i < limit) ?? quiet[0] ?? -1;
  return { mate: false, material: balance[settled] ?? null, moves };
}

/** Pieces of the other side that the piece on `square` attacks and would gain by taking. */
export function targetsOf(chess: Chess, square: Square, color: Color): Array<Placed> {
  const attacker = chess.get(square);
  if (!attacker) {
    return [];
  }
  const targets: Array<Placed> = [];
  for (const piece of chess.board().flat()) {
    if (!piece || piece.color === color || piece.type === "p") {
      continue;
    }
    const attacked = chess.attackers(piece.square, color).includes(square);
    const worthTaking =
      piece.type === "k" ||
      VALUE[piece.type] > VALUE[attacker.type] ||
      !chess.isAttacked(piece.square, other(color));
    if (attacked && worthTaking) {
      targets.push({ piece: piece.type, square: piece.square });
    }
  }
  return targets.sort((a, b) => VALUE[b.piece] - VALUE[a.piece]);
}
