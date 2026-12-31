import { z } from "zod";

export const colorSchema = z.enum(["w", "b"]);
export type Color = z.infer<typeof colorSchema>;

const pieceSchema = z.enum(["p", "n", "b", "r", "q", "k"]);
export type Piece = z.infer<typeof pieceSchema>;

const placedSchema = z.object({ piece: pieceSchema, square: z.string() });
export type Placed = z.infer<typeof placedSchema>;

/** Why the move was a mistake. Every kind is something a player can see on the board. */
const reasonSchema = z.discriminatedUnion("kind", [
  z.object({ in: z.number(), kind: z.literal("mate") }),
  z.object({ by: placedSchema, kind: z.literal("fork"), targets: z.array(placedSchema) }),
  z.object({ kind: z.literal("loose"), lost: placedSchema }),
  z.object({ kind: z.literal("trade"), lost: placedSchema }),
  z.object({ in: z.number(), kind: z.literal("missed-mate") }),
  z.object({ kind: z.literal("missed-win"), won: placedSchema }),
]);
export type Reason = z.infer<typeof reasonSchema>;

/** What the better move does about it. */
const remedySchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("defends"), square: z.string(), with: placedSchema }),
  z.object({ kind: z.literal("moves-away"), piece: pieceSchema }),
  z.object({ kind: z.literal("captures"), piece: pieceSchema }),
  z.object({ kind: z.literal("mates") }),
  z.object({ kind: z.literal("other") }),
]);
export type Remedy = z.infer<typeof remedySchema>;

const moveSchema = z.object({ san: z.string(), uci: z.string() });

export const momentSchema = z.object({
  /** Moves nearly as good as the best one. All of them count as right. */
  accepted: z.array(moveSchema).min(1),
  best: moveSchema,
  color: colorSchema,
  fen: z.string(),
  moveNumber: z.number(),
  played: moveSchema,
  /** The opponent's move that led to this position. */
  previous: moveSchema.nullable(),
  reason: reasonSchema,
  remedy: remedySchema,
  /** How the opponent punishes the played move. */
  reply: moveSchema.nullable(),
  /** The punishment was already threatened before the mistake. */
  threatened: z.boolean(),
  winAfter: z.number(),
  winBefore: z.number(),
});
export type Moment = z.infer<typeof momentSchema>;

export const topicSchema = z.enum(["threats", "safety", "forks", "trades", "mates", "chances"]);
export type Topic = z.infer<typeof topicSchema>;

export function topicOf({ reason, threatened }: Pick<Moment, "reason" | "threatened">): Topic {
  switch (reason.kind) {
    case "mate":
      return threatened ? "threats" : "mates";
    case "missed-mate":
      return "mates";
    case "fork":
      return threatened ? "threats" : "forks";
    case "loose":
      return threatened ? "threats" : "safety";
    case "trade":
      return "trades";
    case "missed-win":
      return "chances";
  }
}
