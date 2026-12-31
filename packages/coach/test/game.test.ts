import { expect, it } from "vitest";
import { readPgn } from "../src/index.ts";

it("reads a game with clocks and comments in a row", () => {
  const game = readPgn(
    '[White "Ana {1}"]\n[Black "Rival"]\n\n1. e4 { [%eval 0.1] } { [%clk 0:10:00] } 1... e5 {[%clk 0:09:58]} 1-0',
  );
  expect(game).toMatchObject({ black: "Rival", white: "Ana {1}" });
  expect(game.plies.map(({ color, san }) => color + san)).toEqual(["we4", "be5"]);
});
