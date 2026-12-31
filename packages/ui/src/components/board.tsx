import { cn } from "cn";
import type { PointerEvent, ReactElement, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { prefersStill } from "../motion/engine.ts";
import type { BoardPiece, Side } from "./board-pieces.ts";
import { follow, placeOf, squaresFor } from "./board-pieces.ts";
import { Piece } from "./drawing.tsx";
import { useLabels } from "./labels.tsx";

export type Mark = "good" | "last" | "near" | "risk";

const MARKS: Record<Mark, string> = {
  good: "bg-board-good",
  last: "bg-board-last",
  near: "bg-board-near",
  risk: "bg-board-risk inset-ring-4 inset-ring-mark-blunder",
};

const SQUASH = [
  { transform: "none" },
  { offset: 0.2, transform: "scale(1.14,.82)" },
  { offset: 0.55, transform: "translateY(-10%) scale(.92,1.12)" },
  { offset: 0.85, transform: "scale(1.14,.8)" },
  { transform: "none" },
];

export interface BoardProps {
  /** A move to point at, as "g1f3". */
  arrow?: string | null;
  /** A small sign on the corner of a square. */
  badge?: { children: ReactNode; square: string } | null;
  className?: string;
  fen: string;
  /** A piece that nods to show where to start. */
  hint?: string | null;
  marks?: Partial<Record<string, Mark>>;
  onMove?: (from: string, to: string) => void;
  side: Side;
  /** Where the piece on a square may go. Without it the board only shows. */
  targetsFrom?: (square: string) => Array<string>;
}

function MovingPiece({
  isHeld,
  isHint,
  piece,
  side,
}: {
  isHeld: boolean;
  isHint: boolean;
  piece: BoardPiece;
  side: Side;
}): ReactElement {
  const body = useRef<HTMLDivElement>(null);
  const known = useRef(piece.square);
  useEffect(() => {
    if (known.current !== piece.square) {
      known.current = piece.square;
      if (!prefersStill()) {
        body.current?.animate(SQUASH, { duration: 320 });
      }
    }
  }, [piece.square]);
  const { column, row } = placeOf(piece.square, side);
  return (
    <div
      className={cn(
        "pointer-events-none absolute top-0 left-0 size-1/8 transition-transform duration-250 ease-out",
        isHeld && "z-1",
      )}
      style={{ transform: `translate(${column * 100}%, ${row * 100}%)` }}
    >
      <div className={cn("size-full origin-[50%_90%]", isHint && "animate-nod")} ref={body}>
        <Piece
          className={cn(
            "size-full transition-transform duration-150 ease-spring",
            isHeld && "-translate-y-[7%] scale-110",
          )}
          color={piece.color}
          type={piece.type}
        />
      </div>
    </div>
  );
}

/** On every board: beginners still look for the square a move talks about. */
const COORDINATE =
  "pointer-events-none absolute text-[clamp(11px,3cqw,15px)] leading-none font-bold text-ink";

const SQUARE = 10;

function centreOf(square: string, side: Side): { x: number; y: number } {
  const { column, row } = placeOf(square, side);
  return { x: (column + 0.5) * SQUARE, y: (row + 0.5) * SQUARE };
}

function Arrow({ side, uci }: { side: Side; uci: string }): ReactElement {
  const from = centreOf(uci.slice(0, 2), side);
  const to = centreOf(uci.slice(2, 4), side);
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const angle = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full opacity-75"
      viewBox={`0 0 ${8 * SQUARE} ${8 * SQUARE}`}
    >
      <path
        className="fill-mark-best"
        d={`M2.5 -0.9H${length - 3.6}V-2.5L${length} 0L${length - 3.6} 2.5V0.9H2.5z`}
        transform={`translate(${from.x} ${from.y}) rotate(${angle})`}
      />
    </svg>
  );
}

function Badge({
  children,
  side,
  square,
}: {
  children: ReactNode;
  side: Side;
  square: string;
}): ReactElement {
  const { column, row } = placeOf(square, side);
  return (
    <div
      className="pointer-events-none absolute z-1 -translate-x-2/3 -translate-y-1/3 animate-dot"
      style={{
        left: `${Math.min(8, column + 1.1) * 12.5}%`,
        top: `${Math.max(row, 0.15) * 12.5}%`,
      }}
    >
      {children}
    </div>
  );
}

/** Moves by tap, by drag or by keyboard. Every square is a button. */
export function Board({
  arrow,
  badge,
  className,
  fen,
  hint,
  marks = {},
  onMove,
  side,
  targetsFrom,
}: BoardProps): ReactElement {
  const labels = useLabels();
  const [state, setState] = useState(() => ({ fen, pieces: follow([], fen) }));
  const [held, setHeld] = useState<string | null>(null);
  if (state.fen !== fen) {
    setState({ fen, pieces: follow(state.pieces, fen) });
    setHeld(null);
  }
  const targets = held && targetsFrom ? targetsFrom(held) : [];

  const touch = (square: string): void => {
    if (held && targets.includes(square)) {
      setHeld(null);
      onMove?.(held, square);
      return;
    }
    setHeld(square !== held && targetsFrom?.(square).length ? square : null);
  };

  // A drag is a press on one square and a release on another.
  const drop = (event: PointerEvent): void => {
    const under = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>("[data-square]");
    const to = under?.dataset.square;
    if (held && to && to !== held && targets.includes(to)) {
      touch(to);
    }
  };

  return (
    <div
      aria-label={labels.board[side]}
      className={cn(
        "@container relative aspect-square touch-none [--foreground:var(--ink)] select-none overflow-hidden rounded-md",
        className,
      )}
      onPointerUp={drop}
      role="group"
    >
      <div className="grid size-full grid-cols-8 grid-rows-8">
        {squaresFor(side).map((square, i) => {
          const piece = state.pieces.find((one) => one.square === square);
          const isDark = (i + Math.floor(i / 8)) % 2 === 1;
          const isTarget = targets.includes(square);
          const isActive = isTarget || Boolean(targetsFrom?.(square).length);
          const mark = marks[square];
          return (
            <button
              aria-label={
                piece ? `${square}, ${labels.pieces[piece.color][piece.type] ?? ""}` : square
              }
              aria-pressed={square === held}
              className={cn(
                "relative transition-colors duration-200 focus-visible:z-1 focus-visible:-outline-offset-3",
                isDark ? "bg-board-dark" : "bg-board-light",
                mark && MARKS[mark],
                square === held && "bg-board-held",
                isActive ? "cursor-pointer" : "cursor-default",
              )}
              data-square={square}
              key={square}
              onClick={(event) => {
                // Pointers are handled on press. Only a keyboard click has no pointer detail.
                if (event.detail === 0) {
                  touch(square);
                }
              }}
              onPointerDown={(event) => {
                event.currentTarget.releasePointerCapture(event.pointerId);
                touch(square);
              }}
              tabIndex={isActive ? 0 : -1}
              type="button"
            >
              {i % 8 === 0 && (
                <span aria-hidden className={cn(COORDINATE, "top-[4%] left-[5%]")}>
                  {square[1]}
                </span>
              )}
              {i >= 56 && (
                <span aria-hidden className={cn(COORDINATE, "right-[6%] bottom-[3%]")}>
                  {square[0]}
                </span>
              )}
              {isTarget && (
                <span className="absolute inset-[34%] z-1 animate-dot rounded-full bg-foreground/40 transition-transform hover:scale-140" />
              )}
            </button>
          );
        })}
      </div>
      {state.pieces.map((piece) => (
        <MovingPiece
          isHeld={piece.square === held}
          isHint={piece.square === hint && !held}
          key={piece.id}
          piece={piece}
          side={side}
        />
      ))}
      {arrow && <Arrow side={side} uci={arrow} />}
      {badge && (
        <Badge key={badge.square} side={side} square={badge.square}>
          {badge.children}
        </Badge>
      )}
    </div>
  );
}
