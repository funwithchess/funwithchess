import { createTRPCClient, httpBatchLink } from "@trpc/client";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { vi } from "vitest";
import { createAccounts } from "../src/accounts.ts";
import { createApp } from "../src/app.ts";
import { createAuth } from "../src/auth.ts";
import { readEnv } from "../src/env.ts";
import type { Action } from "../src/limits.ts";
import type { Mail } from "../src/mail/provider.ts";
import { openQueue } from "../src/queue.ts";
import { createReviews } from "../src/reviews.ts";
import type { AppRouter } from "../src/router.ts";

process.loadEnvFile(`${import.meta.dirname}/../../../.env.example`);
const local = readEnv();

/** The real app on its own database. `redisDb` keeps the test files apart. */
export async function startApp(name: string, redisDb: number) {
  const env = { ...local, REDIS_URL: `${local.REDIS_URL}/${redisDb}`, S3_BUCKET: "chess-test" };
  const database = `chess_test_${name}`;
  const admin = postgres(env.DATABASE_URL, { max: 1, onnotice: () => null });
  await admin`drop database if exists ${admin(database)} with (force)`;
  await admin`create database ${admin(database)}`;
  const url = new URL(env.DATABASE_URL);
  url.pathname = `/${database}`;
  const sql = postgres(url.href, { onnotice: () => null });
  const db = drizzle(sql);
  await migrate(db, { migrationsFolder: `${import.meta.dirname}/../migrations` });
  const { queue, redis } = await openQueue(env.REDIS_URL);
  await redis.flushdb();

  const mails: Array<Mail> = [];
  const sendMail = vi.fn((mail: Mail) => {
    mails.push(mail);
    return Promise.resolve();
  });
  const allow = vi.fn((_: Action, __: string) => Promise.resolve(true));
  const reviews = createReviews(db);
  const app = createApp({
    auth: createAuth(db, env, sendMail),
    clientOf: () => "client-1",
    context: {
      accounts: createAccounts(db),
      allow,
      enqueue: async (id, client) => {
        await queue.add({ group: client, id, payload: "", sub: id });
      },
      notify: () => Promise.reject(new Error("The mail server is down")),
      reviews,
    },
    isHealthy: () => Promise.resolve(true),
    origin: env.WEB_ORIGIN,
  });
  const request = async (path: string, init?: RequestInit): Promise<Response> =>
    app.fetch(new Request(new URL(path, env.API_URL), init));
  const clientFor = (cookie = "") =>
    createTRPCClient<AppRouter>({
      links: [
        httpBatchLink({
          fetch: (input, init) => request(String(input), init as RequestInit),
          headers: { cookie },
          url: `${env.API_URL}/trpc`,
        }),
      ],
    });
  const stop = async (): Promise<void> => {
    await Promise.all([redis.quit(), sql.end()]);
    await admin`drop database ${admin(database)} with (force)`;
    await admin.end();
  };
  return { allow, clientFor, env, mails, queue, request, reviews, sendMail, sql, stop };
}
