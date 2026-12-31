import type { Language } from "@chess/coach";
import { languageSchema, pickLanguage } from "@chess/coach";
import type { Locale } from "date-fns";
import { keep } from "../lib/kept.ts";
import { LANGUAGE_KEY } from "./site.ts";
import type { text as portuguese } from "./pt.ts";

export type AppText = typeof portuguese;

interface Catalogue {
  dateLocale: Locale;
  text: AppText;
}

/** Only the language in use is downloaded. */
const TEXTS: Record<Language, () => Promise<Catalogue>> = {
  en: () => import("./en.ts"),
  es: () => import("./es.ts"),
  "pt-BR": () => import("./pt.ts"),
};

const chosen = keep<Language | null>(LANGUAGE_KEY, languageSchema.nullable(), null);
/** A Worker has a navigator without languages. */
const wanted = (): ReadonlyArray<string> => globalThis.navigator?.languages ?? [];
const preferred = (): Language => chosen.get() ?? pickLanguage(wanted());

let open: (Catalogue & { language: Language }) | null = null;

/** Must finish before a page of the app is drawn. */
export async function openLanguage(language: Language = preferred()): Promise<void> {
  if (open?.language !== language) {
    const { dateLocale, text } = await TEXTS[language]();
    open = { dateLocale, language, text };
  }
}

function opened(): NonNullable<typeof open> {
  if (!open) {
    throw new Error("The language was not opened");
  }
  return open;
}

/** The sentences of the app in the open language. */
export const t = (): AppText => opened().text;
export const currentLanguage = (): Language => opened().language;

export const currentDates = (): Locale => opened().dateLocale;

/** For numbers and countries. Mexico and Spain share the words, not the decimal mark. */
export function currentLocale(): string {
  const { language } = opened();
  const [base] = language.split("-");
  return wanted().find((tag) => tag.split("-")[0] === base) ?? language;
}

export async function chooseLanguage(language: Language): Promise<void> {
  await openLanguage(language);
  chosen.set(language);
}

/** The language of the page the person came from. It never replaces a choice. */
export async function suggestLanguage(tag: string): Promise<void> {
  const language = languageSchema.safeParse(tag);
  if (chosen.get() === null && language.success) {
    await chooseLanguage(language.data);
  }
}

export function useLanguage(): Language {
  chosen.use();
  return currentLanguage();
}
