import type { Analysis, Color, Engine, Game, PlayedGame, Ply, Position } from "@chess/coach";
import { analyseGame, analysePosition, readPgn } from "@chess/coach";
import type { QueryClient } from "@tanstack/react-query";
import { queryOptions } from "@tanstack/react-query";
import { Chess } from "chess.js";
import { z } from "zod";
import { noteAccuracy } from "./accuracy.ts";
import { complete } from "./attempt.ts";
import { loadEngine } from "./engine.ts";
import { keep } from "./kept.ts";

const MAX_WORKERS = 4;
const MAX_PLIES = 600;

export interface Side {
  name: string;
  rating: number | null;
}

/** A game to look at, wherever it came from. */
export interface Subject {
  accuracy: PlayedGame["accuracy"];
  color: Color;
  game: Game;
  id: string;
  sides: Record<Color, Side>;
}

export function subjectOf(played: PlayedGame, player: Side): Subject {
  const { accuracy, color, id, opponent, opponentRating, pgn } = played;
  const rival: Side = { name: opponent, rating: opponentRating };
  return {
    accuracy,
    color,
    game: readPgn(pgn),
    id,
    sides: color === "w" ? { b: rival, w: player } : { b: player, w: rival },
  };
}

/** The last game someone pasted. Its text stays in this browser. */
export const pasted = keep(
  "chess-for-fun:pasted",
  z.object({ id: z.string(), pgn: z.string() }).nullable(),
  null,
);

/** `null` when the text is not a game we can read. */
export function readPasted(pgn: string): Game | null {
  try {
    const game = readPgn(pgn.trim());
    return game.plies.length > 0 && game.plies.length <= MAX_PLIES ? game : null;
  } catch {
    return null;
  }
}

/** Rejects when the person leaves, so the engines stop at once. */
const leaving = (signal: AbortSignal): Promise<never> =>
  new Promise((_, reject) => {
    signal.addEventListener("abort", () => {
      reject(new Error("The person left the page"));
    });
  });

const progressKey = (id: string): Array<string> => ["analysis-progress", id];

/** How many positions are ready, from 0 to 1. */
export const progressOf = (id: string) =>
  queryOptions({ enabled: false, initialData: 0, queryFn: () => 0, queryKey: progressKey(id) });

async function analyse(
  { game, id }: Subject,
  client: QueryClient,
  signal: AbortSignal,
): Promise<Analysis> {
  const cores = Math.floor(navigator.hardwareConcurrency / 2);
  const engine = await loadEngine(Math.max(1, Math.min(MAX_WORKERS, cores)));
  try {
    const work = analyseGame(engine, game, (done, total) => {
      client.setQueryData(progressKey(id), done / total);
    });
    const analysis = await Promise.race([work, leaving(signal)]);
    noteAccuracy(id, analysis.accuracy);
    return analysis;
  } finally {
    engine.close();
  }
}

export const analysisOf = (subject: Subject) =>
  queryOptions({
    gcTime: Number.POSITIVE_INFINITY,
    queryFn: ({ client, signal }) => analyse(subject, client, signal),
    queryKey: ["analysis", subject.id],
    refetchOnWindowFocus: false,
    retry: false,
    staleTime: Number.POSITIVE_INFINITY,
  });

let live: Promise<Engine> | null = null;

/** One engine for the moves a person tries. It opens with the first try. */
async function look(fen: string): Promise<Position> {
  live ??= loadEngine(1);
  return analysePosition(await live, fen);
}

export function closeLive(): void {
  const opened = live;
  live = null;
  void opened?.then(
    (engine) => {
      engine.close();
    },
    () => null,
  );
}

export const positionOf = (fen: string) =>
  queryOptions({
    queryFn: () => look(fen),
    queryKey: ["position", fen],
    refetchOnWindowFocus: false,
    retry: false,
    staleTime: Number.POSITIVE_INFINITY,
  });

/** A move someone tries on the board, in the same form as the moves of a game. */
export function tryMove(fen: string, uci: string): Ply {
  const { after, before, color, lan, san } = new Chess(fen).move(complete(fen, uci));
  return { after, before, color, san, uci: lan };
}
