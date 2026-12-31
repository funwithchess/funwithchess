import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import type { ReactElement } from "react";
import { useEffect, useRef, useState } from "react";
import { t } from "../i18n/language.ts";
import { longDay, monthName } from "../lib/words.ts";
import { dayKey, weeksUntil, yearQuery } from "../lib/year.ts";

/** One colour, from a little to a lot. It is the colour of a move just played. */
const STEPS = ["bg-secondary", "bg-primary/35", "bg-primary/60", "bg-primary/80", "bg-primary"];

/** One game, two or three, up to six, more. Fixed, so a colour always means the same. */
function stepOf(count: number): number {
  if (count < 2) {
    return count;
  }
  if (count < 4) {
    return 2;
  }
  return count < 7 ? 3 : 4;
}

function monthAt(week: Array<Date | null>): string | null {
  const first = week.find((day) => day?.getDate() === 1);
  return first ? monthName(first) : null;
}

/** The days with chess in the last year. An empty day is only empty. */
export function Year({ username }: { username: string }): ReactElement {
  const text = t().year;
  const { data: counts, isError, refetch } = useQuery(yearQuery(username));
  const [now] = useState(Date.now);
  const [pointed, setPointed] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // On a phone the year does not fit. Today does.
    box.current?.scrollTo({ left: box.current.scrollWidth });
  }, []);
  const weeks = weeksUntil(now);
  const days = weeks.flat().filter((day) => day !== null);
  const played = days.map((day) => counts?.[dayKey(day)] ?? 0);
  const total = played.reduce((sum, count) => sum + count, 0);
  const active = played.filter((count) => count > 0).length;
  const summary = text.summary(active, total);
  if (isError) {
    return (
      <p className="rounded-md bg-card p-4" role="alert">
        {text.silent}{" "}
        <button className="cursor-pointer underline" onClick={() => void refetch()} type="button">
          {t().common.tryAgain}
        </button>
      </p>
    );
  }
  return (
    <div className="grid gap-3 rounded-lg bg-card p-4">
      <p className="min-h-6" role="status">
        {counts ? <b>{summary}</b> : text.counting}
      </p>
      <div
        aria-label={counts ? summary : text.counting}
        className="overflow-x-auto pb-1"
        ref={box}
        role="img"
      >
        <div
          className={cn(
            "grid min-w-160 grid-cols-[repeat(53,minmax(0,1fr))] gap-0.5 transition-opacity",
            !counts && "opacity-50",
          )}
          onPointerLeave={() => {
            setPointed(null);
          }}
        >
          {weeks.map((week, i) => (
            <div
              className="grid grid-cols-[minmax(0,1fr)] gap-0.5"
              key={dayKey(week[0] ?? new Date(now))}
            >
              <span className="h-5 w-0 text-xs whitespace-nowrap text-muted-foreground">
                {i < weeks.length - 2 && monthAt(week)}
              </span>
              {week.map((day, row) => {
                const count = day ? (counts?.[dayKey(day)] ?? 0) : 0;
                return day ? (
                  <span
                    className={cn("aspect-square rounded-[2px]", STEPS[stepOf(count)])}
                    key={dayKey(day)}
                    onPointerEnter={() => {
                      setPointed(text.day(longDay(day), count));
                    }}
                  />
                ) : (
                  <span className="aspect-square" key={row} />
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="flex min-h-5 flex-wrap items-center justify-between gap-x-4 text-sm text-muted-foreground">
        <span>{pointed ?? text.from}</span>
        <span aria-hidden className="flex items-center gap-1">
          {text.less}
          {STEPS.map((step) => (
            <span className={cn("size-3 rounded-[2px]", step)} key={step} />
          ))}
          {text.more}
        </span>
      </div>
    </div>
  );
}
