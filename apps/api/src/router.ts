import type { Language } from "@chess/coach";
import { colorSchema, progressSchema, readPgn } from "@chess/coach";
import { initTRPC, TRPCError } from "@trpc/server";
import { z } from "zod";
import type { Accounts } from "./accounts.ts";
import { SCOPES } from "./accounts.ts";
import type { SignedIn, Ways } from "./auth.ts";
import type { Allow } from "./limits.ts";
import type { Reviews } from "./reviews.ts";
import { feedbackKind } from "./schema.ts";

export interface Context {
  accounts: Accounts;
  allow: Allow;
  /** An anonymous key for this person, used for fairness and limits. */
  client: string;
  enqueue(id: string, client: string): Promise<void>;
  /** For names we invent. */
  language: Language;
  /** Tells the maintainers that a message arrived. */
  notify(kind: string, text: string): Promise<void>;
  reviews: Reviews;
  signedIn(): Promise<SignedIn | null>;
  ways: Ways;
}

const MAX_PLIES = 400;

const t = initTRPC.context<Context>().create();

/** Everything built on this belongs to one account. */
const personal = t.procedure.use(async ({ ctx, next }) => {
  const me = await ctx.signedIn();
  if (!me) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }
  return next({ ctx: { me } });
});

function readMoves(pgn: string): string {
  try {
    const { plies } = readPgn(pgn);
    if (plies.length > 0 && plies.length <= MAX_PLIES) {
      return plies.map(({ uci }) => uci).join(" ");
    }
  } catch (error) {
    throw new TRPCError({ cause: error, code: "BAD_REQUEST", message: "Unreadable game" });
  }
  throw new TRPCError({ code: "BAD_REQUEST", message: "Empty or too long game" });
}

export const router = t.router({
  account: t.router({
    delete: personal.mutation(({ ctx }) => ctx.accounts.delete(ctx.me.id)),
    me: t.procedure.query(async ({ ctx }) => {
      const me = await ctx.signedIn();
      return me && { ...me, ...(await ctx.accounts.player(me.id, ctx.language)) };
    }),
    rename: personal.mutation(({ ctx }) => ctx.accounts.rename(ctx.me.id, ctx.language)),
    setRanked: personal
      .input(
        z.object({ isRanked: z.boolean(), rating: z.number().int().min(0).max(4000).nullable() }),
      )
      .mutation(({ ctx, input }) => ctx.accounts.setRanked(ctx.me.id, input, ctx.language)),
    ways: t.procedure.query(({ ctx }) => ctx.ways),
  }),
  feedback: t.router({
    send: t.procedure
      .input(
        z.object({
          kind: z.enum(feedbackKind.enumValues),
          text: z.string().trim().min(1).max(2000),
        }),
      )
      .mutation(async ({ ctx, input: { kind, text } }) => {
        if (!(await ctx.allow("feedback", ctx.client))) {
          throw new TRPCError({ code: "TOO_MANY_REQUESTS" });
        }
        await ctx.accounts.addFeedback(kind, text);
        // The message is already safe. A mail server that is down is our problem, not theirs.
        await ctx.notify(kind, text).catch((error: unknown) => {
          console.error("Feedback mail failed:", error);
        });
      }),
  }),
  progress: t.router({
    sync: personal
      .input(progressSchema)
      .mutation(({ ctx, input }) => ctx.accounts.sync(ctx.me.id, input)),
  }),
  ranking: t.router({
    week: personal
      .input(z.object({ scope: z.enum(SCOPES) }))
      .query(({ ctx, input }) => ctx.accounts.week(ctx.me.id, input.scope)),
  }),
  review: t.router({
    get: t.procedure
      .input(z.object({ id: z.string().length(43) }))
      .query(async ({ ctx, input }) => {
        const state = await ctx.reviews.state(input.id);
        if (!state) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        return state;
      }),
    request: t.procedure
      .input(z.object({ color: colorSchema, pgn: z.string().max(40_000) }))
      .mutation(async ({ ctx, input }) => {
        const moves = readMoves(input.pgn);
        if (!(await ctx.allow("review", ctx.client))) {
          throw new TRPCError({ code: "TOO_MANY_REQUESTS" });
        }
        const { id, isReady } = await ctx.reviews.add(moves, input.color);
        // Adding a waiting review again is harmless, and it rescues one the queue lost.
        if (!isReady) {
          await ctx.enqueue(id, ctx.client);
        }
        return { id };
      }),
  }),
});

export type AppRouter = typeof router;
