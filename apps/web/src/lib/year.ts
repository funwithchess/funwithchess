import { gamesIn, monthsOf } from "@chess/coach";
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { keep } from "./kept.ts";

const WEEKS = 53;

const countsSchema = z.record(z.string(), z.number());
type Counts = z.infer<typeof countsSchema>;

/** Finished months never change, so each is asked for only once. */
export const pastMonths = keep(
  "chess-for-fun:year",
  z.object({ months: z.record(z.string(), countsSchema), username: z.string() }).nullable(),
  null,
);

const two = (value: number): string => String(value).padStart(2, "0");

/** "2026-12-31", in the person's own time. */
export function dayKey(day: Date): string {
  return `${day.getFullYear()}-${two(day.getMonth() + 1)}-${two(day.getDate())}`;
}

export function countDays(endings: Array<number>): Counts {
  const counts: Counts = {};
  for (const endedAt of endings) {
    const key = dayKey(new Date(endedAt));
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

/** Whole weeks from Monday, ending with this one. Days ahead are `null`. */
export function weeksUntil(now: number): Array<Array<Date | null>> {
  const today = new Date(now);
  const offset = (today.getDay() + 6) % 7;
  return Array.from({ length: WEEKS }, (_, week) =>
    Array.from({ length: 7 }, (__, day) => {
      const back = (WEEKS - 1 - week) * 7 + offset - day;
      return back < 0
        ? null
        : new Date(today.getFullYear(), today.getMonth(), today.getDate() - back);
    }),
  );
}

async function yearOf(username: string, now: number): Promise<Counts> {
  const kept = pastMonths.get();
  const known = kept?.username === username ? kept.months : {};
  const start = weeksUntil(now)[0]?.[0] ?? new Date(now);
  const [firstMonth, current] = [
    dayKey(start).slice(0, 7),
    new Date(now).toISOString().slice(0, 7),
  ];
  const months = await monthsOf(username);
  const found: Array<[string, Counts]> = [];
  for (const month of months.filter((one) => one >= firstMonth)) {
    // One at a time: Chess.com refuses many requests at once.
    const counts =
      known[month] ?? countDays((await gamesIn(username, month)).map(({ endedAt }) => endedAt));
    found.push([month, counts]);
  }
  const past = found.filter(([month]) => month < current);
  pastMonths.set({ months: Object.fromEntries(past), username });
  const total: Counts = {};
  for (const [day, count] of found.flatMap(([, counts]) => Object.entries(counts))) {
    total[day] = (total[day] ?? 0) + count;
  }
  return total;
}

export const yearQuery = (username: string) =>
  queryOptions({
    queryFn: () => yearOf(username.toLowerCase(), Date.now()),
    queryKey: ["year", username.toLowerCase()],
    retry: 1,
    staleTime: 300_000,
  });
