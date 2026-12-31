import { z } from "zod";
import { keep } from "./kept.ts";

const visitsSchema = z.object({
  /** The account was offered once. We do not insist. */
  isAccountOffered: z.boolean(),
  isStepsClosed: z.boolean(),
  /** The account whose lessons are in this browser. */
  owner: z.string().nullable(),
  sawMasters: z.boolean(),
});

const kept = keep("chess-for-fun:visits", visitsSchema, {
  isAccountOffered: false,
  isStepsClosed: false,
  owner: null,
  sawMasters: false,
});

export const visits = {
  ...kept,
  note: (change: Partial<z.infer<typeof visitsSchema>>): void => {
    kept.set({ ...kept.get(), ...change });
  },
};
