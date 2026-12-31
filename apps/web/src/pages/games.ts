import type { PlayedGame } from "@chess/coach";
import { isPlayerNotFound, recentGames } from "@chess/coach";
import { queryOptions } from "@tanstack/react-query";
import { paceStart } from "../lib/pace.ts";
import { review } from "../lib/review.ts";

/** A page of the list. The rest is already here for whoever wants more. */
export const COUNT = 10;
/** Coming back to the tab after this looks for new games. */
const FRESH_FOR = 15_000;

export const gamesOf = (username: string) =>
  queryOptions({
    queryFn: () => recentGames(username, { count: COUNT, since: paceStart(Date.now()) }),
    queryKey: ["games", username.toLowerCase()],
    refetchOnWindowFocus: true,
    retry: (failures, error) => failures < 2 && !isPlayerNotFound(error),
    staleTime: FRESH_FOR,
  });

export const reviewOf = (game: PlayedGame) =>
  queryOptions({
    gcTime: Number.POSITIVE_INFINITY,
    queryFn: () => review(game),
    queryKey: ["review", game.id],
    retry: false,
    staleTime: Number.POSITIVE_INFINITY,
  });

/** Chess.com ids are addresses. The last part is enough for ours. */
export const shortId = (game: PlayedGame): string => game.id.split("/").at(-1) ?? game.id;
