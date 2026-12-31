import type { Color, Level, PlayedGame, Result } from "@chess/coach";
import { colorSchema, LEVELS } from "@chess/coach";
import { Chess } from "chess.js";
import { z } from "zod";
import { COACHES } from "./coaches.ts";
import { keep } from "./kept.ts";

const tableSchema = z.object({
  coach: z.enum(COACHES.map(({ drawing }) => drawing)),
  color: colorSchema,
  hasResigned: z.boolean(),
  level: z.enum(LEVELS),
  /** In the engine's notation, as "e2e4". */
  moves: z.array(z.string()),
  startedAt: z.number(),
});

export type Table = z.infer<typeof tableSchema>;

/** The game on the table. It stays here, so closing the page never loses it. */
export const table = keep("chess-for-fun:table", tableSchema.nullable(), null);

export function newTable(coach: Table["coach"], level: Level, color: Color): Table {
  return { coach, color, hasResigned: false, level, moves: [], startedAt: Date.now() };
}

export function replay({ moves }: Table): Chess {
  const chess = new Chess();
  for (const move of moves) {
    chess.move(move);
  }
  return chess;
}

export function resultOf({ color, hasResigned }: Table, chess: Chess): Result | null {
  if (hasResigned) {
    return "loss";
  }
  if (!chess.isGameOver()) {
    return null;
  }
  if (!chess.isCheckmate()) {
    return "draw";
  }
  return chess.turn() === color ? "loss" : "win";
}

export const tableId = ({ startedAt }: Table): string => `mestre-${startedAt}`;

/** Lets the review read a game played here as it reads one from Chess.com. */
export function asPlayedGame(played: Table): PlayedGame | null {
  const chess = replay(played);
  const result = resultOf(played, chess);
  return (
    result && {
      accuracy: null,
      color: played.color,
      endedAt: played.startedAt,
      id: tableId(played),
      moves: chess.moveNumber(),
      opponent: played.coach,
      opponentRating: null,
      pgn: chess.pgn(),
      rating: null,
      result,
      startedAt: played.startedAt,
      timeClass: "master",
      timeControl: null,
    }
  );
}
