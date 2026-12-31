import { createPool } from "@chess/coach";
import { createProcessEngine } from "@chess/coach/process";
import { Redis } from "ioredis";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { startReviewWorker } from "../src/review-worker.ts";
import { createStorage } from "../src/storage.ts";
import { startApp } from "./harness.ts";

const PGN = "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. d3 Nf6 5. Ng5 h6";

const { allow, clientFor, env, queue, reviews, stop } = await startApp("review", 15);
const api = clientFor();
const blocking = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
const engine = createPool(2, createProcessEngine);
const storage = createStorage(env);

beforeAll(() => storage.prepare());
afterAll(async () => {
  engine.close();
  await Promise.all([blocking.quit(), stop()]);
});

it("reviews a game in the background and answers from the database afterwards", async () => {
  const { id } = await api.review.request.mutate({ color: "b", pgn: PGN });
  await expect(api.review.get.query({ id })).resolves.toEqual({ status: "queued" });

  const worker = startReviewWorker({ blocking, concurrency: 1, engine, queue, reviews, storage });
  await vi.waitFor(
    async () => {
      await expect(api.review.get.query({ id })).resolves.toMatchObject({
        moments: [{ best: { san: "O-O" }, played: { san: "h6" } }],
        status: "ready",
      });
    },
    { interval: 100, timeout: 15_000 },
  );
  await worker.stop();

  await expect(api.review.request.mutate({ color: "b", pgn: PGN })).resolves.toEqual({ id });
  await expect(queue.get(id)).resolves.toBeNull();
});

it("rejects what is not a game, and people over the limit", async () => {
  await expect(api.review.request.mutate({ color: "w", pgn: "1. e9" })).rejects.toThrow(
    "Unreadable game",
  );
  allow.mockResolvedValueOnce(false);
  await expect(api.review.request.mutate({ color: "w", pgn: "1. e4" })).rejects.toMatchObject({
    data: { code: "TOO_MANY_REQUESTS" },
  });
});
