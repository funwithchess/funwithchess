import type { PlayedGame } from "@chess/coach";
import { expect, it, vi } from "vitest";
import { paceOf, weekOf } from "../src/lib/pace.ts";
import { countDays, dayKey, weeksUntil } from "../src/lib/year.ts";

vi.stubGlobal("localStorage", { getItem: () => null });
const { openLanguage } = await import("../src/i18n/language.ts");
const { scoreName } = await import("../src/lib/words.ts");
await openLanguage("pt-BR");

// A Thursday.
const now = new Date(2026, 11, 31, 12, 0).getTime();
const daysAgo = (days: number): number => new Date(2026, 11, 31 - days, 11, 0).getTime();
const game = (days: number, rating: number, timeClass = "rapid"): PlayedGame => ({
  accuracy: null,
  color: "w",
  endedAt: daysAgo(days),
  moves: 20,
  id: `${days}-${timeClass}`,
  opponent: "rival",
  opponentRating: 500,
  pgn: "",
  rating,
  result: "win",
  startedAt: daysAgo(days),
  timeClass,
  timeControl: "600",
});

it("follows the rating of the kind of game played most", () => {
  const games = [game(1, 520), game(2, 900, "blitz"), game(3, 505), game(5, 500), game(40, 100)];
  expect(paceOf(games, now)).toEqual({
    change: 20,
    isBest: true,
    rating: 520,
    ratings: [500, 505, 520],
    timeClass: "rapid",
  });
  expect(paceOf([game(1, 520)], now)).toBeNull();
});

it("marks the days of this week, and leaves the days ahead open", () => {
  expect(weekOf([game(0, 1), game(3, 1), game(4, 1)], now)).toEqual([
    true,
    false,
    false,
    true,
    null,
    null,
    null,
  ]);
});

it("lays the year out in whole weeks that end with this one", () => {
  const weeks = weeksUntil(now);
  expect(weeks).toHaveLength(53);
  expect(weeks.every((week) => week.length === 7)).toBe(true);
  expect(weeks[0]?.[0]?.getDay()).toBe(1);
  expect(weeks[52]?.map((day) => day && dayKey(day))).toEqual([
    "2026-12-28",
    "2026-12-29",
    "2026-12-30",
    "2026-12-31",
    null,
    null,
    null,
  ]);
  expect(countDays([daysAgo(0), daysAgo(0), daysAgo(1)])).toEqual({
    "2026-12-30": 1,
    "2026-12-31": 2,
  });
});

const cp = (value: number): string => scoreName({ kind: "cp", value });

it("writes a score as players read it", () => {
  expect([cp(130), cp(-540), cp(2), cp(-3)]).toEqual(["+1,3", "-5,4", "0,0", "0,0"]);
  expect(scoreName({ kind: "mate", value: -3 })).toBe("-M3");
});
