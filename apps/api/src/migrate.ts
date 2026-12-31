import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { readEnv } from "./env.ts";

const sql = postgres(readEnv().DATABASE_URL, { max: 1, onnotice: () => null });
await migrate(drizzle(sql), { migrationsFolder: `${import.meta.dirname}/../migrations` });
await sql.end();
