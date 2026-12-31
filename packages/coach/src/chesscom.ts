import { z } from "zod";
import type { Accuracy } from "./accuracy.ts";
import type { Color } from "./moment.ts";

const BASE = "https://api.chess.com/pub/player";
const MONTHS_BACK = 3;

export const usernameSchema = z
  .string()
  .trim()
  .regex(/^[\w-]{3,25}$/);

const playerSchema = z.object({ rating: z.number(), result: z.string(), username: z.string() });
const gameSchema = z.object({
  /** Only in games someone already reviewed on Chess.com. */
  accuracies: z.object({ black: z.number(), white: z.number() }).optional(),
  black: playerSchema,
  end_time: z.number(),
  pgn: z.string().optional(),
  rules: z.string(),
  time_class: z.string(),
  time_control: z.string(),
  url: z.string(),
  white: playerSchema,
});
const profileSchema = z.object({ country: z.url() });
const archivesSchema = z.object({ archives: z.array(z.url()) });
const monthSchema = z.object({ games: z.array(gameSchema) });

export type Result = "win" | "loss" | "draw";

export interface PlayedGame {
  /** As Chess.com measured it, which is not exactly how we do. */
  accuracy: Accuracy | null;
  color: Color;
  endedAt: number;
  id: string;
  /** Full moves, counted as Chess.com does: one for both sides. */
  moves: number;
  opponent: string;
  opponentRating: number | null;
  pgn: string;
  /** What the player was rated in this kind of game. */
  rating: number | null;
  result: Result;
  startedAt: number;
  timeClass: string;
  /** Seconds and increment as "600+5", or days per move as "1/86400". */
  timeControl: string | null;
}

export class PlayerNotFound extends Error {
  override name = "PlayerNotFound";
}

export class SourceUnavailable extends Error {
  override name = "SourceUnavailable";
}

/** Checks the name, so it also works on an error that crossed a worker or another bundle. */
export function isPlayerNotFound(error: unknown): boolean {
  return z.object({ name: z.literal("PlayerNotFound") }).safeParse(error).success;
}

type Fetch = (url: string) => Promise<Response>;

async function read<T>(get: Fetch, url: string, schema: z.ZodType<T>): Promise<T> {
  const response = await get(url).catch((error: unknown) => {
    throw new SourceUnavailable("Chess.com did not answer", { cause: error });
  });
  if (response.status === 404) {
    throw new PlayerNotFound();
  }
  if (!response.ok) {
    throw new SourceUnavailable(`Chess.com answered ${response.status}`);
  }
  return schema.parse(await response.json());
}

/** Reads the PGN as text, because replaying ten games only to count moves would delay the list. */
function countMoves(pgn: string): number {
  const text = pgn.replaceAll(/\{[^}]*\}|^\[.*\]$/gm, " ");
  const numbers = Array.from(text.matchAll(/(?<![\w-])(\d+)\.+/g), ([, number]) => Number(number));
  return Math.max(0, ...numbers);
}

function startOf(pgn: string): number | null {
  const [, date] = /^\[UTCDate "([\d.]+)"\]/m.exec(pgn) ?? [];
  const [, time] = /^\[UTCTime "([\d:]+)"\]/m.exec(pgn) ?? [];
  const start = Date.parse(`${date?.replaceAll(".", "-")}T${time}Z`);
  return Number.isNaN(start) ? null : start;
}

function toPlayedGame(game: z.infer<typeof gameSchema>, username: string): PlayedGame | null {
  if (game.rules !== "chess" || !game.pgn) {
    return null;
  }
  const isWhite = game.white.username.toLowerCase() === username.toLowerCase();
  const [me, opponent] = isWhite ? [game.white, game.black] : [game.black, game.white];
  const lostOrDrew = opponent.result === "win" ? "loss" : "draw";
  return {
    accuracy: game.accuracies ? { b: game.accuracies.black, w: game.accuracies.white } : null,
    color: isWhite ? "w" : "b",
    endedAt: game.end_time * 1000,
    id: game.url,
    moves: countMoves(game.pgn),
    opponent: opponent.username,
    opponentRating: opponent.rating,
    pgn: game.pgn,
    rating: me.rating,
    result: me.result === "win" ? "win" : lostOrDrew,
    startedAt: startOf(game.pgn) ?? game.end_time * 1000,
    timeClass: game.time_class,
    timeControl: game.time_control,
  };
}

// Asks whether the browser's copy is still good, so a game that just ended appears.
const fresh: Fetch = (url) => fetch(url, { cache: "no-cache" });

/** The months in which the player finished a game, as "2026-12", newest first. */
export async function monthsOf(username: string, get: Fetch = fresh): Promise<Array<string>> {
  const player = usernameSchema.parse(username).toLowerCase();
  const { archives } = await read(get, `${BASE}/${player}/games/archives`, archivesSchema);
  return archives
    .flatMap((url) => {
      const [, year, month] = /\/(\d{4})\/(\d{2})$/.exec(url) ?? [];
      return year && month ? [`${year}-${month}`] : [];
    })
    .toReversed();
}

/** Every game of one month, newest first. */
export async function gamesIn(
  username: string,
  month: string,
  get: Fetch = fresh,
): Promise<Array<PlayedGame>> {
  const player = usernameSchema.parse(username).toLowerCase();
  const url = `${BASE}/${player}/games/${month.replace("-", "/")}`;
  const { games } = await read(get, url, monthSchema);
  return games.toReversed().flatMap((game) => toPlayedGame(game, player) ?? []);
}

/** Whole months, newest first, until there are enough games and `since` is covered. */
export async function recentGames(
  username: string,
  enough: { count: number; since?: number },
  get: Fetch = fresh,
): Promise<Array<PlayedGame>> {
  const { count, since = Number.POSITIVE_INFINITY } = enough;
  const months = await monthsOf(username, get);
  const found: Array<PlayedGame> = [];
  for (const month of months.slice(0, MONTHS_BACK)) {
    // One month at a time: most players need only the newest.
    found.push(...(await gamesIn(username, month, get)));
    if (found.length >= count && Date.parse(month) <= since) {
      break;
    }
  }
  return found;
}

/** Latest public games on Chess.com, newest first. */
export async function latestGames(
  username: string,
  count: number,
  get: Fetch = fresh,
): Promise<Array<PlayedGame>> {
  const games = await recentGames(username, { count }, get);
  return games.slice(0, count);
}

/** Chess.com's code for where a player says they are from, as "BR". Some are its own, as "XE". */
export async function countryOf(
  username: string,
  get: Fetch = (url) => fetch(url),
): Promise<string | null> {
  const player = usernameSchema.parse(username).toLowerCase();
  const { country } = await read(get, `${BASE}/${player}`, profileSchema);
  return /\/([A-Z]{2})$/.exec(country)?.[1] ?? null;
}
