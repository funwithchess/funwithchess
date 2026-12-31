import { Chess } from "chess.js";
import type { Color } from "./moment.ts";
import { play } from "./position.ts";

/** One move as played, with the position before and after it. */
export interface Ply {
  after: string;
  before: string;
  color: Color;
  san: string;
  uci: string;
}

export interface Game {
  black: string;
  plies: Array<Ply>;
  white: string;
}

/** chess.js rejects two comments in a row, which real games have. Nothing here reads comments. */
function withoutComments(pgn: string): string {
  const moves = pgn.search(/^\s*(?:\d+\.|\{)/m);
  return moves < 0 ? pgn : pgn.slice(0, moves) + pgn.slice(moves).replaceAll(/\{[^}]*\}/g, " ");
}

function toPlies(chess: Chess): Array<Ply> {
  return chess.history({ verbose: true }).map(({ after, before, color, lan, san }) => ({
    after,
    before,
    color,
    san,
    uci: lan,
  }));
}

/** Reads moves in UCI notation, separated by spaces, from the usual starting position. */
export function readMoves(moves: string): Game {
  const chess = new Chess();
  for (const uci of moves.split(" ")) {
    play(chess, uci);
  }
  return { black: "?", plies: toPlies(chess), white: "?" };
}

export function readPgn(pgn: string): Game {
  const chess = new Chess();
  chess.loadPgn(withoutComments(pgn));
  const headers = chess.getHeaders();
  return {
    black: headers.Black ?? "?",
    plies: toPlies(chess),
    white: headers.White ?? "?",
  };
}
