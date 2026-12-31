import type { Engine } from "@chess/coach";
import { REVIEW_VERSION, readMoves, reviewGame } from "@chess/coach";
import { startGroupedWorker } from "fairmq";
import type { GroupedQueue } from "fairmq";
import type { Redis } from "ioredis";
import type { Reviews } from "./reviews.ts";
import type { Storage } from "./storage.ts";

const MAX_ATTEMPTS = 3;

export interface WorkerOptions {
  blocking: Redis;
  concurrency: number;
  engine: Engine;
  queue: GroupedQueue;
  reviews: Reviews;
  storage: Storage;
}

export function startReviewWorker(options: WorkerOptions): ReturnType<typeof startGroupedWorker> {
  const { blocking, concurrency, engine, queue, reviews, storage } = options;

  const review = async (id: string): Promise<void> => {
    const pending = await reviews.toReview(id);
    if (!pending) {
      return;
    }
    const { moments, winChances } = await reviewGame(engine, readMoves(pending.moves), {
      color: pending.color,
    });
    // The full evaluation lets us tune how moments are picked without running Stockfish again.
    await storage.putJson(`reviews/v${REVIEW_VERSION}/${id}.json`, {
      ...pending,
      moments,
      winChances,
    });
    await reviews.finish(id, moments);
  };

  return startGroupedWorker({
    backoffMs: (attempts) => 1000 * 2 ** (attempts - 1),
    blocking,
    concurrency,
    handler: async ({ attempts, id }) => {
      try {
        await review(id);
      } catch (error) {
        if (attempts + 1 >= MAX_ATTEMPTS) {
          await reviews.fail(id);
        }
        throw error;
      }
    },
    log: console,
    maxAttempts: MAX_ATTEMPTS,
    queue,
  });
}
