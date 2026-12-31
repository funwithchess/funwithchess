import type { Language } from "@chess/coach";
import type { SitePage } from "./site.ts";
import { SITE, SITE_LANGUAGES } from "./site.ts";

const siteUrl = import.meta.env.VITE_SITE_URL;

export const absolute = (path: string): string | undefined =>
  siteUrl ? new URL(path, siteUrl).href : undefined;

/** Tells search engines which address is this page, and which are its translations. */
export function pageLinks(page: SitePage, language: Language) {
  const canonical = absolute(SITE[language][page]);
  if (!canonical) {
    return [];
  }
  return [
    { href: canonical, rel: "canonical" },
    ...SITE_LANGUAGES.map((one) => ({
      href: absolute(SITE[one][page]),
      hrefLang: one,
      rel: "alternate",
    })),
    { href: absolute(SITE.en[page]), hrefLang: "x-default", rel: "alternate" },
  ];
}
