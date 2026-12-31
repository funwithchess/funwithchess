import { defineGroupedCommands, GroupedQueue, loadGroupedScripts } from "fairmq";
import { Redis } from "ioredis";

export interface ReviewQueue {
  queue: GroupedQueue;
  redis: Redis;
}

/** Each player is a group, so one person with many games never holds back the others. */
export async function openQueue(url: string, name = "reviews"): Promise<ReviewQueue> {
  const redis = defineGroupedCommands(new Redis(url, { maxRetriesPerRequest: 1 }));
  redis.on("error", (error: Error) => {
    console.warn("Redis connection error:", error.message);
  });
  await loadGroupedScripts(redis);
  const queue = new GroupedQueue(redis, { leaseMs: 60_000, name, ordered: false });
  return { queue, redis };
}
