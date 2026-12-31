import { afterAll, expect, it } from "vitest";
import { accuracyOf, moveAccuracy } from "../src/accuracy.ts";
import { createProcessEngine } from "../src/engine/process.ts";
import { analyseGame, createPool, readPgn } from "../src/index.ts";

const engine = createPool(3, createProcessEngine);
afterAll(() => {
  engine.close();
});

it("grades the moves that decide a short game", async () => {
  const game = readPgn("1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7#");
  const { accuracy, grades, positions } = await analyseGame(engine, game);
  expect(grades.slice(-2)).toEqual(["blunder", expect.stringMatching(/best|great/)]);
  expect(positions).toHaveLength(8);
  expect(positions[6]).toMatchObject({
    lines: [{ san: ["Qxf7#"], score: { kind: "mate", value: 1 } }, {}, {}],
    whiteChance: 100,
  });
  expect(positions.at(-1)).toMatchObject({ lines: [], whiteChance: 100 });
  expect(accuracy.w).toBeGreaterThan(accuracy.b ?? 100);
});

it("measures how much each side kept", () => {
  expect(moveAccuracy(50, 60)).toBe(100);
  expect(moveAccuracy(80, 20)).toBeLessThan(10);
  expect(accuracyOf([50])).toEqual({ b: null, w: null });
  const { b, w } = accuracyOf([50, 50, 90, 90, 90, 90]);
  expect(w).toBeGreaterThan(99);
  expect(b).toBeLessThan(80);
});
