import type { PlayedGame } from "@chess/coach";

const DAY = 86_400_000;
export const PACE_DAYS = 30;

export const paceStart = (now: number): number => now - PACE_DAYS * DAY;

export interface Pace {
  change: number;
  /** The latest game left the rating higher than any other in the period. */
  isBest: boolean;
  rating: number;
  /** After each game, oldest first. */
  ratings: Array<number>;
  timeClass: string;
}

/** The rating in the kind of game played most. `null` until there are two games to compare. */
export function paceOf(games: Array<PlayedGame>, now: number): Pace | null {
  const recent = games.filter(({ endedAt, rating }) => endedAt >= paceStart(now) && rating);
  const kinds = [...Map.groupBy(recent, ({ timeClass }) => timeClass)];
  const [most] = kinds.toSorted(([, a], [, b]) => b.length - a.length);
  if (!most) {
    return null;
  }
  const [timeClass, played] = most;
  const ratings = played.flatMap(({ rating }) => rating ?? []).toReversed();
  const [first] = ratings;
  const rating = ratings.at(-1);
  if (first === undefined || rating === undefined || ratings.length < 2) {
    return null;
  }
  const isBest = rating > first && ratings.slice(0, -1).every((one) => one < rating);
  return { change: rating - first, isBest, rating, ratings, timeClass };
}

/** From Monday to Sunday, whether a game ended on that day. Days ahead are `null`. */
export function weekOf(games: Array<PlayedGame>, now: number): Array<boolean | null> {
  const today = new Date(now);
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  monday.setDate(monday.getDate() - ((today.getDay() + 6) % 7));
  const played = new Set(games.map(({ endedAt }) => new Date(endedAt).toDateString()));
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(monday);
    day.setDate(day.getDate() + i);
    return day.getTime() > now ? null : played.has(day.toDateString());
  });
}
