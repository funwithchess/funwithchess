import type { Moment } from "@chess/coach";
import { beforeEach, expect, it, vi } from "vitest";
import { after, judge, targetsFrom } from "../src/lib/attempt.ts";

const items = new Map<string, string>();
const storage = {
  getItem: (key: string) => items.get(key) ?? null,
  setItem: (key: string, value: string) => void items.set(key, value),
};
vi.stubGlobal("localStorage", storage);
const { createStore, dueLessons } = await import("../src/lib/store.ts");

const DAY = 86_400_000;
const moment: Moment = {
  accepted: [{ san: "O-O", uci: "e8g8" }],
  best: { san: "O-O", uci: "e8g8" },
  color: "b",
  fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p1N1/2B1P3/3P4/PPP2PPP/RNBQK2R b KQkq - 2 5",
  moveNumber: 5,
  played: { san: "h6", uci: "h7h6" },
  previous: { san: "Ng5", uci: "f3g5" },
  reason: { kind: "loose", lost: { piece: "p", square: "f7" } },
  remedy: { kind: "other" },
  reply: { san: "Nxf7", uci: "g5f7" },
  threatened: true,
  winAfter: 20,
  winBefore: 50,
};

beforeEach(() => {
  items.clear();
});

it("brings a lesson back the next day, and a remembered one three days later", () => {
  const store = createStore(storage);
  store.save(moment, 0);
  store.save(moment, 5);
  const [lesson] = store.get().lessons;
  expect(store.get().lessons).toHaveLength(1);
  expect(dueLessons(store.get(), DAY - 1)).toEqual([]);
  expect(dueLessons(store.get(), DAY)).toEqual([lesson]);

  const id = lesson?.id ?? "";
  expect(store.recall(id, true, DAY / 2)).toEqual({ due: DAY, step: 0 });
  expect(store.recall(id, true, DAY)).toEqual({ due: 4 * DAY, step: 1 });
  expect(createStore(storage).get()).toEqual(store.get());
});

it("keeps a copy of saved lessons it cannot read", () => {
  vi.spyOn(console, "error").mockReturnValue();
  items.set("chess-for-fun", "{broken");
  const store = createStore(storage);
  store.setUsername("ana_1");
  expect(store.get()).toMatchObject({ lessons: [], reviewed: [], username: "ana_1" });
  expect(items.get("chess-for-fun:unreadable")).toBe("{broken");
});

it("judges a try and plays it", () => {
  expect(judge(moment, "e8", "g8")).toBe("right");
  expect(judge(moment, "h7", "h6")).toBe("played");
  expect(judge(moment, "a7", "a6")).toBe("other");
  expect(targetsFrom(moment.fen, "e8")).toEqual(expect.arrayContaining(["g8", "f8"]));
  expect(after("8/P6k/8/8/8/8/8/K7 w - - 0 1", "a7a8")).toMatch(/^Q7/);
});
