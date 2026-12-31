import type { Grade } from "@chess/coach";
import { cn } from "cn";
import type { ReactElement } from "react";
import { t } from "../i18n/language.ts";

const MARKS: Record<Grade, { className: string; symbol: string }> = {
  best: { className: "bg-mark-best text-white", symbol: "★" },
  blunder: { className: "bg-mark-blunder text-white", symbol: "??" },
  good: { className: "bg-track text-white", symbol: "✓" },
  great: { className: "bg-mark-great text-white", symbol: "!" },
  inaccuracy: { className: "bg-mark-inaccuracy text-ink", symbol: "?!" },
  mistake: { className: "bg-mark-mistake text-white", symbol: "?" },
};

export const GRADES: Array<Grade> = ["great", "best", "good", "inaccuracy", "mistake", "blunder"];
export const gradeName = (grade: Grade): string => t().grades[grade];

/** The signs players know. Always a symbol and a colour together. */
export function MoveMark({ className, grade }: { className?: string; grade: Grade }): ReactElement {
  const { className: colors, symbol } = MARKS[grade];
  return (
    <span
      aria-hidden
      className={cn(
        "inline-grid size-5 flex-none place-items-center rounded-full text-xs leading-none font-bold",
        colors,
        className,
      )}
    >
      {symbol}
    </span>
  );
}
