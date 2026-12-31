import type { Color, Moment, Progress } from "@chess/coach";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const reviewStatus = pgEnum("review_status", ["queued", "ready", "failed"]);

/** Holds moves and lessons only. No name says whose game it was. */
export const reviews = pgTable("reviews", {
  color: text().$type<Color>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  id: text().primaryKey(),
  moments: jsonb().$type<Array<Moment>>(),
  /** Moves in UCI notation, separated by spaces. */
  moves: text().notNull(),
  status: reviewStatus().default("queued").notNull(),
});

const moment = (name: string) => timestamp(name, { withTimezone: true });

/** The next four tables are the ones better-auth reads and writes. */
export const user = pgTable("user", {
  createdAt: moment("created_at").defaultNow().notNull(),
  email: text().notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  id: text().primaryKey(),
  image: text(),
  name: text().notNull(),
  updatedAt: moment("updated_at").defaultNow().notNull(),
});

const userId = () =>
  text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" });

export const session = pgTable(
  "session",
  {
    createdAt: moment("created_at").defaultNow().notNull(),
    expiresAt: moment("expires_at").notNull(),
    id: text().primaryKey(),
    ipAddress: text("ip_address"),
    token: text().notNull().unique(),
    updatedAt: moment("updated_at").defaultNow().notNull(),
    userAgent: text("user_agent"),
    userId: userId(),
  },
  (table) => [index().on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    accessToken: text("access_token"),
    accessTokenExpiresAt: moment("access_token_expires_at"),
    accountId: text("account_id").notNull(),
    createdAt: moment("created_at").defaultNow().notNull(),
    id: text().primaryKey(),
    idToken: text("id_token"),
    password: text(),
    providerId: text("provider_id").notNull(),
    refreshToken: text("refresh_token"),
    refreshTokenExpiresAt: moment("refresh_token_expires_at"),
    scope: text(),
    updatedAt: moment("updated_at").defaultNow().notNull(),
    userId: userId(),
  },
  (table) => [index().on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    createdAt: moment("created_at").defaultNow().notNull(),
    expiresAt: moment("expires_at").notNull(),
    id: text().primaryKey(),
    identifier: text().notNull(),
    updatedAt: moment("updated_at").defaultNow().notNull(),
    value: text().notNull(),
  },
  (table) => [index().on(table.identifier)],
);

/** What other people may see: an invented name and a piece. */
export const players = pgTable("players", {
  isRanked: boolean("is_ranked").default(false).notNull(),
  nickname: text().notNull(),
  piece: text().notNull(),
  /** Only used to compare people of a similar level. Nobody sees it. */
  rating: integer(),
  userId: userId().primaryKey(),
});

export const progress = pgTable("progress", {
  state: jsonb().$type<Progress>().notNull(),
  updatedAt: moment("updated_at").defaultNow().notNull(),
  userId: userId().primaryKey(),
});

export const remembered = pgTable(
  "remembered",
  {
    at: moment("at").defaultNow().notNull(),
    lessonId: text("lesson_id").notNull(),
    userId: userId(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.lessonId, table.at] }),
    index().on(table.at),
  ],
);

export const feedbackKind = pgEnum("feedback_kind", ["idea", "problem", "praise"]);

/** Anonymous on purpose: there is no user here. */
export const feedback = pgTable("feedback", {
  createdAt: moment("created_at").defaultNow().notNull(),
  id: uuid().defaultRandom().primaryKey(),
  kind: feedbackKind().notNull(),
  text: text().notNull(),
});
