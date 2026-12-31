import type { Analysis, Grade } from "@chess/coach";
import { cn } from "cn";
import type { ReactElement } from "react";
import { t } from "../i18n/language.ts";

const DOTS: Partial<Record<Grade, string>> = {
  blunder: "bg-mark-blunder",
  great: "bg-mark-great",
  mistake: "bg-mark-mistake",
};

/** The whole game at a glance: white grows when White is better. Drag it to move through time. */
export function Course({
  analysis: { grades, positions },
  at,
  onGo,
}: {
  analysis: Analysis;
  at: number;
  onGo: (ply: number) => void;
}): ReactElement {
  const last = positions.length - 1;
  const points = positions.map(({ whiteChance }, i) => `${i},${100 - whiteChance}`).join(" ");
  const left = (ply: number): string => `${(ply / last) * 100}%`;
  return (
    <div className="relative h-18 rounded-sm bg-ink inset-ring-1 inset-ring-track has-focus-visible:outline-3 has-focus-visible:outline-offset-3">
      <svg
        aria-hidden
        className="absolute inset-0 size-full rounded-sm"
        preserveAspectRatio="none"
        viewBox={`0 0 ${last} 100`}
      >
        <polygon fill="#fff" points={`0,100 ${points} ${last},100`} />
        <path
          className="stroke-track"
          d={`M0 50H${last}`}
          strokeDasharray="3 3"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span
        aria-hidden
        className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-primary"
        style={{ left: left(at) }}
      />
      {grades.map((grade, i) => {
        const color = DOTS[grade];
        const chance = positions[i + 1]?.whiteChance ?? 50;
        return (
          color && (
            <span
              aria-hidden
              className={cn("absolute size-2 -translate-1/2 rounded-full ring-2 ring-white", color)}
              // Moves never change place, so their number is a good key.
              key={i}
              style={{ left: left(i + 1), top: `${Math.min(94, Math.max(6, 100 - chance))}%` }}
            />
          )
        );
      })}
      <input
        aria-label={t().analysis.slider}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
        max={last}
        min={0}
        onChange={(event) => {
          onGo(event.target.valueAsNumber);
        }}
        type="range"
        value={at}
      />
    </div>
  );
}
