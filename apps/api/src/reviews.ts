import { createHash } from "node:crypto";
import type { Color, Moment } from "@chess/coach";
import { REVIEW_VERSION } from "@chess/coach";
import { and, eq, ne } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { reviews } from "./schema.ts";

export type ReviewState =
  | { status: "queued" | "failed" }
  | { moments: Array<Moment>; status: "ready" };

export interface Reviews {
  /** Registers a game once. A failed review goes back to waiting. */
  add(moves: string, color: Color): Promise<{ id: string; isReady: boolean }>;
  fail(id: string): Promise<void>;
  finish(id: string, moments: Array<Moment>): Promise<void>;
  state(id: string): Promise<ReviewState | null>;
  toReview(id: string): Promise<{ color: Color; moves: string } | null>;
}

export function reviewId(moves: string, color: Color): string {
  return createHash("sha256").update(`${REVIEW_VERSION}:${color}:${moves}`).digest("base64url");
}

export function createReviews(db: PostgresJsDatabase): Reviews {
  return {
    async add(moves, color) {
      const id = reviewId(moves, color);
      await db
        .insert(reviews)
        .values({ color, id, moves })
        .onConflictDoUpdate({
          set: { status: "queued" },
          setWhere: eq(reviews.status, "failed"),
          target: reviews.id,
        });
      const [row] = await db
        .select({ status: reviews.status })
        .from(reviews)
        .where(eq(reviews.id, id));
      return { id, isReady: row?.status === "ready" };
    },
    async fail(id) {
      await db
        .update(reviews)
        .set({ status: "failed" })
        .where(and(eq(reviews.id, id), ne(reviews.status, "ready")));
    },
    async finish(id, moments) {
      await db
        .update(reviews)
        .set({ finishedAt: new Date(), moments, status: "ready" })
        .where(eq(reviews.id, id));
    },
    async state(id) {
      const [row] = await db
        .select({ moments: reviews.moments, status: reviews.status })
        .from(reviews)
        .where(eq(reviews.id, id));
      if (!row) {
        return null;
      }
      return row.status === "ready"
        ? { moments: row.moments ?? [], status: "ready" }
        : { status: row.status };
    },
    async toReview(id) {
      const [row] = await db
        .select({ color: reviews.color, moves: reviews.moves })
        .from(reviews)
        .where(and(eq(reviews.id, id), ne(reviews.status, "ready")));
      return row ?? null;
    },
  };
}
