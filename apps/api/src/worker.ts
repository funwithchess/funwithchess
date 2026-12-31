import { availableParallelism } from "node:os";
import { createPool } from "@chess/coach";
import { createProcessEngine } from "@chess/coach/process";
import { drizzle } from "drizzle-orm/postgres-js";
import { Redis } from "ioredis";
import postgres from "postgres";
import { readEnv } from "./env.ts";
import { openQueue } from "./queue.ts";
import { startReviewWorker } from "./review-worker.ts";
import { createReviews } from "./reviews.ts";
import { createStorage } from "./storage.ts";

const env = readEnv();
// One core stays free for the rest of the machine.
const engines = Math.max(1, availableParallelism() - 1);
const sql = postgres(env.DATABASE_URL);
const { queue, redis } = await openQueue(env.REDIS_URL);
const blocking = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
const engine = createPool(engines, createProcessEngine);
const storage = createStorage(env);
await storage.prepare();

const worker = startReviewWorker({
  blocking,
  concurrency: 2,
  engine,
  queue,
  reviews: createReviews(drizzle(sql)),
  storage,
});
console.log(`Review worker with ${engines} engines`);

process.once("SIGTERM", () => {
  void worker.stop().then(async () => {
    engine.close();
    await Promise.all([blocking.quit(), redis.quit(), sql.end()]);
  });
});
