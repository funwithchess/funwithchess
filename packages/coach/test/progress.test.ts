import { expect, it } from "vitest";
import type { Moment, Progress } from "../src/index.ts";
import { mergeProgress, NO_PROGRESS, rememberedSince } from "../src/index.ts";

const lesson = (id: string, step: number, updatedAt: number, due: number | null = 100) => ({
  id,
  moment: {} as Moment,
  recall: { due, step },
  savedAt: 1,
  updatedAt,
});
const device = (change: Partial<Progress>): Progress => ({ ...NO_PROGRESS, ...change });

it("keeps every lesson and the latest schedule, whichever device speaks first", () => {
  const phone = device({ lessons: [lesson("a", 2, 20), lesson("b", 0, 5)], reviewed: ["g1"] });
  const laptop = device({ lessons: [lesson("a", 0, 30), lesson("c", 1, 0)], reviewed: ["g2"] });
  const merged = mergeProgress(phone, laptop);
  expect(merged.lessons.map(({ id, recall }) => [id, recall.step])).toEqual([
    ["a", 0],
    ["b", 0],
    ["c", 1],
  ]);
  expect(merged.reviewed.toSorted()).toEqual(["g1", "g2"]);
  expect(mergeProgress(laptop, phone).lessons).toEqual(merged.lessons);
});

it("brings the player to a new device, and respects leaving one", () => {
  const known = device({ username: "ana_1", usernameAt: 10 });
  expect(mergeProgress(NO_PROGRESS, known).username).toBe("ana_1");
  expect(mergeProgress(known, device({ usernameAt: 11 })).username).toBeNull();
});

it("counts a lesson only when it was due", () => {
  const before = device({ lessons: [lesson("due", 0, 1, 50), lesson("early", 0, 1, 900)] });
  const after = device({
    lessons: [lesson("due", 1, 2), lesson("early", 1, 2), lesson("new", 1, 2)],
  });
  expect(rememberedSince(before, after, 100)).toEqual(["due"]);
});
