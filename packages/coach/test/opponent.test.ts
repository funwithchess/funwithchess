import { expect, it } from "vitest";
import type { Line } from "../src/index.ts";
import { chooseMove } from "../src/index.ts";

const line = (move: string, value: number, kind: "cp" | "mate" = "cp"): Line => ({
  moves: [move],
  score: { kind, value },
});
const lines = [line("e2e4", 40), line("a2a4", -10), line("g2g4", -160)];

/** How often a move is chosen when the dice go evenly from 0 to 1. */
function share(level: "easy" | "firm", move: string): number {
  const rolls = Array.from({ length: 1000 }, (_, i) => chooseMove(lines, level, () => i / 1000));
  return rolls.filter((chosen) => chosen === move).length / 1000;
}

it("errs more often at an easier level, and still prefers good moves", () => {
  expect(share("easy", "g2g4")).toBeGreaterThan(share("firm", "g2g4") * 5);
  expect(share("easy", "e2e4")).toBeGreaterThan(share("easy", "a2a4"));
  expect(share("firm", "e2e4")).toBeGreaterThan(0.7);
});

it("takes a mate and copes with having no move", () => {
  expect(chooseMove([line("d1h5", 1, "mate"), line("a2a3", 100)], "easy", () => 0.99)).toBe("d1h5");
  expect(chooseMove([], "easy", () => 0.5)).toBeNull();
});
