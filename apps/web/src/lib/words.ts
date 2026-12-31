import type { PlayedGame, Recall, Score } from "@chess/coach";
import { differenceInCalendarDays, format, intlFormatDistance, isSameYear } from "date-fns";
import { currentDates, currentLocale, t } from "../i18n/language.ts";

const DAY_IN_SECONDS = 86_400;

function formatsFor(locale: string) {
  return {
    locale,
    number: new Intl.NumberFormat(locale),
    pawns: new Intl.NumberFormat(locale, {
      maximumFractionDigits: 1,
      minimumFractionDigits: 1,
      signDisplay: "exceptZero",
    }),
  };
}

const say = (time: Date | number, pattern: string): string =>
  format(time, pattern, { locale: currentDates() });

let made: ReturnType<typeof formatsFor> | null = null;

/** Making a formatter is slow, so they are made once for each language. */
function formats(): ReturnType<typeof formatsFor> {
  const locale = currentLocale();
  if (made?.locale !== locale) {
    made = formatsFor(locale);
  }
  return made;
}

export const resultName = (result: PlayedGame["result"]): string => t().row.results[result];

export function timeName(timeClass: string): string {
  const names: Record<string, string> = t().row.times;
  return names[timeClass] ?? timeClass;
}

/** "10 + 5", "10 min" or "3 days per move", as players say it. */
export function controlName(control: string): string | null {
  const [, perMove] = /^\d+\/(\d+)$/.exec(control) ?? [];
  if (perMove) {
    const days = Math.round(Number(perMove) / DAY_IN_SECONDS);
    return days > 0 ? t().row.perMove(days) : null;
  }
  const [, base, extra] = /^(\d+)(?:\+(\d+))?$/.exec(control) ?? [];
  if (!base) {
    return null;
  }
  const seconds = Number(base);
  const minutes = formats().number.format(seconds / 60);
  if (extra) {
    return `${minutes} + ${extra}`;
  }
  return seconds < 60 ? `${seconds} s` : `${minutes} min`;
}

/** Today and yesterday by name, then the date, in the person's own time. */
export function startName(time: number, now: number): string {
  const { day, dayWithYear } = t().dates;
  const date = isSameYear(time, now) ? day : dayWithYear;
  const isRecent = differenceInCalendarDays(now, time) <= 1;
  return `${isRecent ? dayName(time, now) : say(time, date)}, ${say(time, "p")}`;
}

export const dayName = (time: number, now: number): string =>
  intlFormatDistance(time, now, { locale: currentLocale(), numeric: "auto", unit: "day" });

export function returnText({ due }: Recall, now: number): string {
  const { known, ready, returns } = t().history;
  if (due === null) {
    return known;
  }
  return due <= now ? ready : returns(dayName(due, now));
}

export function greeting(now: number): string {
  const { afternoon, evening, morning } = t().home.greetings;
  const hour = new Date(now).getHours();
  if (hour < 5 || hour >= 18) {
    return evening;
  }
  return hour < 12 ? morning : afternoon;
}

/** For White, in pawns, as "+1.3". A forced mate is "M3". */
export function scoreName({ kind, value }: Score): string {
  if (kind === "mate") {
    return `${value < 0 || Object.is(value, -0) ? "-" : ""}M${Math.abs(value)}`;
  }
  return formats().pawns.format(value / 100);
}

export const percent = (value: number): string => `${Math.round(value)}%`;

export const longDay = (day: Date): string => say(day, t().dates.longDay);
export const monthName = (day: Date): string => say(day, "LLL").replace(".", "");

/** From Monday to Sunday, in full and as the letter calendars use. */
export const weekdays = (): Array<{ letter: string; name: string }> =>
  Array.from({ length: 7 }, (_, i) => {
    // The first of January of 2024 was a Monday.
    const day = new Date(2024, 0, 1 + i);
    return { letter: say(day, "EEEEE").toUpperCase(), name: say(day, "EEEE") };
  });
