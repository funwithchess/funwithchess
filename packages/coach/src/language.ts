import { z } from "zod";

/** To add one, follow "Another language" in CONTRIBUTING.md: the types show what is missing. */
export const LANGUAGES = ["en", "es", "pt-BR"] as const;
export const languageSchema = z.enum(LANGUAGES);
export type Language = z.infer<typeof languageSchema>;

const baseOf = (tag: string): string => tag.trim().toLowerCase().split(/[-_;]/)[0] ?? "";

/** The first wanted language that we speak, whatever its country. English when there is none. */
export function pickLanguage(wanted: ReadonlyArray<string>): Language {
  for (const tag of wanted) {
    const found = LANGUAGES.find((one) => baseOf(one) === baseOf(tag));
    if (found) {
      return found;
    }
  }
  return "en";
}
