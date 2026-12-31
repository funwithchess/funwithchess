import { createHash } from "node:crypto";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { createAccounts } from "./accounts.ts";
import { createApp } from "./app.ts";
import { createAuth } from "./auth.ts";
import { readEnv } from "./env.ts";
import { createLimits } from "./limits.ts";
import { createMailer } from "./mail/mailer.ts";
import { openQueue } from "./queue.ts";
import { createReviews } from "./reviews.ts";

const env = readEnv();
const sql = postgres(env.DATABASE_URL);
const db = drizzle(sql);
const sendMail = createMailer(env);
const { queue, redis } = await openQueue(env.REDIS_URL);

const app = createApp({
  auth: createAuth(db, env, sendMail),
  clientOf: (request) => {
    const forwarded = env.CLIENT_IP_HEADER && request.headers.get(env.CLIENT_IP_HEADER);
    const address = forwarded || server.requestIP(request)?.address || "unknown";
    return createHash("sha256").update(address).digest("base64url").slice(0, 22);
  },
  context: {
    accounts: createAccounts(db),
    allow: createLimits(redis),
    enqueue: async (id, client) => {
      await queue.add({ group: client, id, payload: "", sub: id });
    },
    notify: async (kind, text) => {
      if (env.FEEDBACK_TO) {
        await sendMail({ subject: `Feedback: ${kind}`, text, to: env.FEEDBACK_TO });
      }
    },
    reviews: createReviews(db),
  },
  isHealthy: () =>
    Promise.all([sql`select 1`, redis.ping()]).then(
      () => true,
      () => false,
    ),
  origin: env.WEB_ORIGIN,
});

const server = Bun.serve({ fetch: app.fetch, port: env.PORT });
console.log(`API on ${server.url.href}`);

process.once("SIGTERM", () => {
  void server.stop().then(() => Promise.all([redis.quit(), sql.end()]));
});
