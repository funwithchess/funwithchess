import type { Accuracy, PlayedGame } from "@chess/coach";
import { z } from "zod";
import { keep } from "./kept.ts";

const MAX_KNOWN = 300;
const accuracySchema = z.object({ b: z.number().nullable(), w: z.number().nullable() });

/** What we measured here, by game. Small enough to keep, so the list can show it later. */
export const measured = keep("chess-for-fun:accuracy", z.record(z.string(), accuracySchema), {});

export function noteAccuracy(id: string, accuracy: Accuracy): void {
  const others = Object.entries(measured.get()).filter(([key]) => key !== id);
  measured.set(Object.fromEntries([...others.slice(1 - MAX_KNOWN), [id, accuracy]]));
}

/** Chess.com's number wins when it exists, so a game never shows two different ones. */
export const useAccuracy = ({
  accuracy,
  id,
}: Pick<PlayedGame, "accuracy" | "id">): Accuracy | null => {
  const ours = measured.use()[id];
  return accuracy ?? ours ?? null;
};
