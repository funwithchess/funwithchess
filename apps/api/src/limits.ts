import type { Redis } from "ioredis";

const HOUR_IN_SECONDS = 3600;

const PER_HOUR = {
  "code-email": 5,
  "code-send": 10,
  "code-try": 30,
  feedback: 10,
  review: 30,
};

export type Action = keyof typeof PER_HOUR;

/** False once someone did an action too many times in the hour. */
export type Allow = (action: Action, who: string) => Promise<boolean>;

export function createLimits(redis: Redis): Allow {
  return async (action, who) => {
    const key = `limit:${action}:${who}`;
    const used = await redis.incr(key);
    if (used === 1) {
      await redis.expire(key, HOUR_IN_SECONDS);
    }
    return used <= PER_HOUR[action];
  };
}
