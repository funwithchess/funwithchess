import type { Color } from "@chess/coach";
import { finalScore } from "@chess/coach";
import { Piece } from "@chess/ui/components/drawing";
import { cn } from "cn";
import type { ReactElement, ReactNode } from "react";
import { t } from "../i18n/language.ts";

/** A king of that colour, on the same grey as the board, so both read well in dark mode. */
export function SideMark({ color }: { color: Color }): ReactElement {
  return <Piece className="size-6 flex-none rounded-sm bg-board-dark" color={color} type="k" />;
}

/** Says whose turn it is, so nobody has to guess it from the position. */
export function Turn({ fen, you }: { fen: string; you?: Color }): ReactElement {
  const turn = fen.split(" ")[1] === "b" ? "b" : "w";
  const text = t().board;
  const end = finalScore(fen);
  if (end) {
    const isMate = end.kind === "mate";
    return (
      <p className="flex items-center gap-2 font-semibold">
        {isMate && <SideMark color={turn === "w" ? "b" : "w"} />}
        {isMate ? text.mateBy[turn === "w" ? "b" : "w"] : text.draw}
      </p>
    );
  }
  return (
    <p className="flex items-center gap-2 font-semibold">
      <SideMark color={turn} />
      {text.turn[turn]}
      {turn === you && <span className="font-normal text-muted-foreground">{text.yourTurn}</span>}
    </p>
  );
}

/** Who is better: the side with more of the bar. The person's side is at the bottom. */
function Advantage({
  label,
  side,
  whiteChance,
}: {
  label: string | null;
  side: Color;
  whiteChance: number;
}): ReactElement {
  const isWhiteAhead = whiteChance >= 50;
  return (
    <div
      aria-label={t().board.advantage(Math.round(whiteChance), Math.round(100 - whiteChance))}
      className={cn(
        "relative flex overflow-hidden rounded-sm bg-ink text-[11px] font-bold inset-ring-1 inset-ring-track",
        side === "w" ? "flex-col-reverse" : "flex-col",
      )}
      role="img"
    >
      <div
        className="w-full bg-white transition-[height] duration-500 ease-out"
        style={{ height: `${Math.min(97, Math.max(3, whiteChance))}%` }}
      />
      {label && (
        <span
          className={cn(
            "absolute inset-x-0 text-center",
            isWhiteAhead ? "text-ink" : "text-white",
            isWhiteAhead === (side === "w") ? "bottom-1" : "top-1",
          )}
        >
          {label}
        </span>
      )}
    </div>
  );
}

/** The board with what a person needs to read it: whose turn it is and who is better. */
export function BoardFrame({
  children,
  className,
  fen,
  label = null,
  note,
  side,
  whiteChance,
  you,
}: {
  children: ReactNode;
  className?: string;
  fen: string;
  label?: string | null;
  note?: ReactNode;
  side: Color;
  whiteChance: number;
  you?: Color;
}): ReactElement {
  return (
    <div className={cn("grid w-full content-start gap-2", className)}>
      <div className="flex min-h-6 flex-wrap items-center justify-between gap-x-4 pl-9">
        <Turn fen={fen} you={you} />
        {note}
      </div>
      <div className="grid grid-cols-[28px_minmax(0,1fr)] gap-2">
        <Advantage label={finalScore(fen) ? null : label} side={side} whiteChance={whiteChance} />
        {children}
      </div>
    </div>
  );
}
