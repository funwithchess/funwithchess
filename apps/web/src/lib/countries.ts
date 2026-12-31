import { countryOf } from "@chess/coach";
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { currentLocale, t } from "../i18n/language.ts";
import { keep } from "./kept.ts";

/** Flags of places Chess.com counts as countries under codes of its own. */
const OWN: Record<string, string> = {
  XA: "ic",
  XB: "es-pv",
  XC: "es-ct",
  XE: "gb-eng",
  XG: "es-ga",
  XS: "gb-sct",
  XW: "gb-wls",
};

const MAX_KNOWN = 200;

export interface Country {
  flag: string;
  name: string;
}

function nameOf(code: string): string | undefined {
  const own: Record<string, string> = t().countries;
  return (
    own[code] ??
    new Intl.DisplayNames(currentLocale(), { fallback: "none", type: "region" }).of(code)
  );
}

/** `null` for "International" and for codes without a flag. */
export function countryFrom(code: string): Country | null {
  const file = OWN[code] ?? code.toLowerCase();
  const name = nameOf(code);
  return name && code !== "XX"
    ? {
        flag: new URL(`../../node_modules/flag-icons/flags/4x3/${file}.svg`, import.meta.url).href,
        name,
      }
    : null;
}

/** Countries rarely change. Keeping them here saves ten requests on every visit. */
export const countries = keep(
  "chess-for-fun:countries",
  z.record(z.string(), z.string().nullable()),
  {},
);

async function find(username: string): Promise<string | null> {
  const key = username.toLowerCase();
  const kept = countries.get()[key];
  if (kept !== undefined) {
    return kept;
  }
  const code = await inTurn(() => countryOf(username));
  const recent = Object.entries(countries.get()).slice(1 - MAX_KNOWN);
  countries.set({ ...Object.fromEntries<string | null>(recent), [key]: code });
  return code;
}

let last: Promise<string | null> = Promise.resolve(null);

/** One player at a time: Chess.com refuses many requests at once. */
function inTurn(run: () => Promise<string | null>): Promise<string | null> {
  const mine = last.then(run);
  last = mine.catch(() => null);
  return mine;
}

export const countryQuery = (username: string) =>
  queryOptions({
    gcTime: Number.POSITIVE_INFINITY,
    queryFn: () => find(username),
    queryKey: ["country", username.toLowerCase()],
    refetchOnWindowFocus: false,
    retry: false,
    staleTime: Number.POSITIVE_INFINITY,
  });
