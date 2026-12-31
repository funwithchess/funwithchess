import type { Language } from "@chess/coach";

export const LANGUAGE_KEY = "chess-for-fun:language";

/** The public pages. Each language has its own addresses, so search engines find all of them. */
export const SITE = {
  en: { home: "/en", name: "English", privacy: "/en/privacy", terms: "/en/terms" },
  es: { home: "/es", name: "Español", privacy: "/es/privacidad", terms: "/es/terminos" },
  "pt-BR": { home: "/", name: "Português", privacy: "/privacidade", terms: "/termos" },
} as const satisfies Record<Language, Record<"home" | "name" | "privacy" | "terms", string>>;

/** In the order people see them. */
export const SITE_LANGUAGES = ["pt-BR", "en", "es"] as const satisfies Array<Language>;

export type SitePage = "home" | "privacy" | "terms";

/** `null` for the app, which speaks the language of the person and not of the address. */
export function siteLanguage(pathname: string): Language | null {
  if (/^\/app(\/|$)/.test(pathname)) {
    return null;
  }
  return SITE_LANGUAGES.find((one) => pathname.split("/")[1] === one) ?? "pt-BR";
}
