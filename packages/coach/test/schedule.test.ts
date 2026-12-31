import { expect, it } from "vitest";
import { firstRecall, nextRecall } from "../src/index.ts";

const DAY = 86_400_000;

it("brings a lesson back after 1, 3, 7 and 21 days, then lets it go", () => {
  let recall = firstRecall(0);
  const waits = [recall.due];
  for (let i = 0; i < 4; i += 1) {
    recall = nextRecall(recall, true, 0);
    waits.push(recall.due);
  }
  expect(waits).toEqual([DAY, 3 * DAY, 7 * DAY, 21 * DAY, null]);
});

it("starts again after a forgotten lesson", () => {
  expect(nextRecall({ due: 0, step: 2 }, false, 0)).toEqual({ due: DAY, step: 0 });
});
