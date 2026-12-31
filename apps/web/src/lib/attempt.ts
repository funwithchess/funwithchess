import type { Moment } from "@chess/coach";
import { Chess } from "chess.js";

export type Verdict = "other" | "played" | "right";

/** Judges the squares only: promoting to a queen or a knight is the same idea here. */
export function judge(moment: Moment, from: string, to: string): Verdict {
  const squares = from + to;
  if (moment.accepted.some(({ uci }) => uci.startsWith(squares))) {
    return "right";
  }
  return moment.played.uci.startsWith(squares) ? "played" : "other";
}

export function targetsFrom(fen: string, square: string): Array<string> {
  const moves = new Chess(fen).moves({ verbose: true });
  return [...new Set(moves.filter(({ from }) => from === square).map(({ to }) => to))];
}

/** The full move. A promotion the player did not choose becomes a queen. */
export function complete(fen: string, uci: string): string {
  const from = uci.slice(0, 2);
  return new Chess(fen).move({ from, promotion: uci[4] ?? "q", to: uci.slice(2, 4) }).lan;
}

/** The position after a move. */
export function after(fen: string, uci: string): string {
  const chess = new Chess(fen);
  chess.move(complete(fen, uci));
  return chess.fen();
}
