import type { Language, Progress } from "@chess/coach";
import { mergeProgress, NO_PROGRESS, rememberedSince } from "@chess/coach";
import { and, between, count, eq, gte, isNull, or, sql } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { inventNickname } from "./nicknames.ts";
import { feedback, players, progress, remembered, user } from "./schema.ts";

const SHOWN = 20;
/** How far apart two ratings may be to count as a similar level. */
const SIMILAR = 200;

export interface Player {
  isRanked: boolean;
  nickname: string;
  piece: string;
}

export interface Placed {
  isYou: boolean;
  nickname: string;
  piece: string;
  /** Places won in the last day. `null` for someone who was not there yet. */
  moved: number | null;
  place: number;
  remembered: number;
  rememberedToday: number;
}

/** Everyone, or only players of a similar level. */
export const SCOPES = ["all", "similar"] as const;
export type Scope = (typeof SCOPES)[number];

export type FeedbackKind = "idea" | "praise" | "problem";

export interface Accounts {
  addFeedback(kind: FeedbackKind, text: string): Promise<void>;
  /** Every row about the person goes with the account. */
  delete(userId: string): Promise<void>;
  /** Makes the player on the first visit. */
  player(userId: string, language: Language): Promise<Player>;
  rename(userId: string, language: Language): Promise<Player>;
  setRanked(
    userId: string,
    choice: { isRanked: boolean; rating: number | null },
    language: Language,
  ): Promise<void>;
  sync(userId: string, sent: Progress): Promise<Progress>;
  week(userId: string, scope: Scope): Promise<Array<Placed>>;
}

const shown = {
  isRanked: players.isRanked,
  nickname: players.nickname,
  piece: players.piece,
};

// Monday at midnight where most players live.
const weekStart = sql<Date>`date_trunc('week', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo'`;

export function createAccounts(db: PostgresJsDatabase): Accounts {
  const player = async (userId: string, language: Language): Promise<Player> => {
    await db
      .insert(players)
      .values({ userId, ...inventNickname(language) })
      .onConflictDoNothing();
    const [found] = await db.select(shown).from(players).where(eq(players.userId, userId));
    if (!found) {
      throw new Error("The player was not created");
    }
    return found;
  };

  return {
    async addFeedback(kind, text) {
      await db.insert(feedback).values({ kind, text });
    },
    async delete(userId) {
      await db.delete(user).where(eq(user.id, userId));
    },
    player,
    async rename(userId, language) {
      const { nickname, ...rest } = await player(userId, language);
      const invented = inventNickname(language, nickname);
      await db.update(players).set(invented).where(eq(players.userId, userId));
      return { ...rest, ...invented };
    },
    async setRanked(userId, choice, language) {
      await player(userId, language);
      await db.update(players).set(choice).where(eq(players.userId, userId));
    },
    sync: (userId, sent) =>
      db.transaction(async (tx) => {
        await tx.insert(progress).values({ state: NO_PROGRESS, userId }).onConflictDoNothing();
        // Two devices may send at once. The second waits and merges with the first.
        const [row] = await tx
          .select({ state: progress.state })
          .from(progress)
          .where(eq(progress.userId, userId))
          .for("update");
        const before = row?.state ?? NO_PROGRESS;
        const state = mergeProgress(before, sent);
        const lessonIds = rememberedSince(before, state, Date.now());
        if (lessonIds.length > 0) {
          await tx.insert(remembered).values(lessonIds.map((lessonId) => ({ lessonId, userId })));
        }
        await tx
          .update(progress)
          .set({ state, updatedAt: new Date() })
          .where(eq(progress.userId, userId));
        return state;
      }),
    async week(userId, scope) {
      const total = count();
      const isOld = sql`${remembered.at} < now() - interval '1 day'`;
      const before = sql<number>`(count(*) filter (where ${isOld}))::int`;
      // On a draw, whoever got there first stays ahead.
      const place = sql<number>`(row_number() over (order by ${total} desc, max(${remembered.at}), ${players.userId}))::int`;
      const placeBefore = sql<number>`(row_number() over (order by ${before} desc, max(${remembered.at}) filter (where ${isOld}), ${players.userId}))::int`;
      const [me] = await db
        .select({ rating: players.rating })
        .from(players)
        .where(eq(players.userId, userId));
      const rating = me?.rating ?? null;
      const isSimilar =
        scope === "all" || rating === null
          ? undefined
          : or(isNull(players.rating), between(players.rating, rating - SIMILAR, rating + SIMILAR));
      const rows = await db
        .select({
          before,
          nickname: players.nickname,
          piece: players.piece,
          place,
          placeBefore,
          remembered: total,
          userId: players.userId,
        })
        .from(remembered)
        .innerJoin(players, eq(players.userId, remembered.userId))
        .where(and(eq(players.isRanked, true), gte(remembered.at, weekStart), isSimilar))
        .groupBy(players.userId)
        .orderBy(place);
      return rows
        .map(({ before: old, placeBefore: oldPlace, userId: id, ...row }) => ({
          ...row,
          isYou: id === userId,
          moved: old > 0 ? oldPlace - row.place : null,
          rememberedToday: row.remembered - old,
        }))
        .filter((row) => row.isYou || row.place <= SHOWN);
    },
  };
}
