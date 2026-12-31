import type { Color, Grade, Ply, Position } from "@chess/coach";
import { cn } from "cn";
import type { ReactElement } from "react";
import { useEffect, useRef } from "react";
import { t } from "../i18n/language.ts";
import { scoreName } from "../lib/words.ts";
import { gradeName, MoveMark } from "./mark.tsx";
import { San } from "./san.tsx";

/** Only moves worth stopping at have a sign. One on every move would hide them. */
const isNotable = (grade: Grade | undefined): grade is Grade =>
  grade !== undefined && grade !== "good" && grade !== "best";

/** Every move of the game. The open one is always in view. */
export function MoveList({
  at,
  grades,
  onGo,
  plies,
}: {
  at: number;
  grades: Array<Grade> | undefined;
  onGo: (ply: number) => void;
  plies: Array<Ply>;
}): ReactElement {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const box = list.current;
    const open = box?.querySelector<HTMLElement>("[aria-current]");
    if (box && open) {
      // `scrollIntoView` would also move the page on a phone.
      box.scrollTop = open.offsetTop - box.clientHeight / 2;
    }
  }, [at]);
  const shift = plies[0]?.color === "b" ? 1 : 0;
  const rows = Array.from({ length: Math.ceil((plies.length + shift) / 2) }, (_, i) => i);
  return (
    <ol
      aria-label={t().analysis.moves}
      className="relative max-h-60 min-h-0 flex-1 overflow-auto lg:max-h-none"
      ref={list}
    >
      {rows.map((row) => (
        <li
          className="grid grid-cols-[36px_minmax(0,1fr)_minmax(0,1fr)] items-center gap-1"
          key={row}
        >
          <span className="text-sm text-muted-foreground">{row + 1}.</span>
          {[0, 1].map((half) => {
            const index = row * 2 + half - shift;
            const ply = plies[index];
            const grade = grades?.[index];
            return ply ? (
              <button
                aria-current={at === index + 1 ? "step" : undefined}
                className="flex min-h-11 lg:min-h-9 cursor-pointer items-center justify-between gap-2 rounded-sm px-2 font-semibold hover:bg-secondary aria-[current=step]:bg-foreground aria-[current=step]:text-background"
                key={ply.color}
                onClick={() => {
                  onGo(index + 1);
                }}
                type="button"
              >
                <San color={ply.color} san={ply.san} />
                {isNotable(grade) && (
                  <>
                    <MoveMark grade={grade} />
                    <span className="sr-only">{gradeName(grade)}</span>
                  </>
                )}
              </button>
            ) : (
              <span key={half} />
            );
          })}
        </li>
      ))}
    </ol>
  );
}

/** What the engine would play from here. Touching a line tries its first move. */
export function BestLines({
  onTry,
  position,
  turn,
}: {
  onTry: (uci: string) => void;
  position: Position | undefined;
  turn: Color;
}): ReactElement {
  const other: Color = turn === "w" ? "b" : "w";
  return (
    <ul
      aria-label={t().analysis.bestLines}
      className="grid min-h-33 lg:min-h-27 grid-cols-[minmax(0,1fr)] content-start"
    >
      {position?.lines.map(({ san, score, uci }) => (
        <li key={uci}>
          <button
            className="flex min-h-11 lg:min-h-9 w-full cursor-pointer items-center gap-2 overflow-hidden rounded-sm px-2 text-left hover:bg-secondary"
            onClick={() => {
              onTry(uci);
            }}
            type="button"
          >
            <b
              className={cn(
                "w-12 flex-none rounded-sm py-0.5 text-center text-sm inset-ring-1 inset-ring-track",
                score.value > 0 ? "bg-white text-ink" : "bg-ink text-white",
              )}
            >
              {scoreName(score)}
            </b>
            <span className="flex gap-2 text-sm">
              {san.map((move, i) => (
                // The same move can come twice in a line, so its place is part of the key.
                <San color={i % 2 === 0 ? turn : other} key={`${i}${move}`} san={move} />
              ))}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
