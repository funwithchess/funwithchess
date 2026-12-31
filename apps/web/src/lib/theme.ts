import { z } from "zod";
import { keep } from "./kept.ts";

const themeSchema = z.enum(["auto", "dark", "light"]);
export type Theme = z.infer<typeof themeSchema>;

const kept = keep<Theme>("chess-for-fun:theme", themeSchema, "auto");

export const theme = {
  choose: (next: Theme): void => {
    const { dataset } = document.documentElement;
    if (next === "auto") {
      delete dataset.theme;
    } else {
      dataset.theme = next;
    }
    kept.set(next);
  },
  use: kept.use,
};
