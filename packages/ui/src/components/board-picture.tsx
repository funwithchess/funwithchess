import { cn } from "cn";
import type { CSSProperties, ReactElement } from "react";
import type { Mark } from "./board.tsx";
import type { Side } from "./board-pieces.ts";
import { placeOf, readFen } from "./board-pieces.ts";
import { pictureUrl } from "./picture.tsx";

const DARK_SQUARES = Array.from({ length: 64 }, (_, i) => [i % 8, Math.floor(i / 8)] as const)
  .filter(([column, row]) => (column + row) % 2 === 1)
  .map(([column, row]) => `M${column} ${row}h1v1h-1z`)
  .join("");

const FILLS: Record<Mark, string> = {
  good: "fill-board-good",
  last: "fill-board-last",
  near: "fill-board-near",
  risk: "fill-board-risk",
};

const HEAD = 0.3;

function Arrow({ move, side }: { move: string; side: Side }): ReactElement {
  const from = placeOf(move.slice(0, 2), side);
  const to = placeOf(move.slice(2), side);
  const across = to.column - from.column;
  const down = to.row - from.row;
  const length = Math.hypot(across, down) - HEAD;
  const turn = (Math.atan2(down, across) * 180) / Math.PI;
  return (
    <path
      className="fill-success"
      d={`M0-.09H${length - HEAD}V-.24L${length} 0L${length - HEAD} .24V.09H0z`}
      transform={`translate(${from.column + 0.5} ${from.row + 0.5}) rotate(${turn})`}
    />
  );
}

function Mistake({ side, square }: { side: Side; square: string }): ReactElement {
  const { column, row } = placeOf(square, side);
  return (
    <g transform={`translate(${column + 0.8} ${row + 0.2})`}>
      <g className="animate-mark">
        <circle className="fill-mark-blunder" r=".24" />
        <text className="fill-white font-bold" fontSize=".26" textAnchor="middle" y=".09">
          ??
        </text>
      </g>
    </g>
  );
}

/** A position to look at. It is one light image that needs no scripts; `Board` is the one to play on. */
export function BoardPicture({
  arrows = [],
  className,
  fen,
  label,
  marks = {},
  mistake,
  moved = {},
  side,
}: {
  arrows?: Array<string>;
  className?: string;
  fen: string;
  /** Says the position and the idea to someone who cannot see it. */
  label: string;
  marks?: Partial<Record<string, Mark>>;
  mistake?: string;
  /** Where a piece came from, by the square it is on. It slides in when the board is seen. */
  moved?: Partial<Record<string, string>>;
  side: Side;
}): ReactElement {
  return (
    <svg
      aria-label={label}
      className={cn("block aspect-square w-full rounded-md", className)}
      role="img"
      viewBox="0 0 8 8"
    >
      <path className="fill-board-light" d="M0 0h8v8H0z" />
      <path className="fill-board-dark" d={DARK_SQUARES} />
      {Object.entries(marks).map(([square, mark]) => {
        const { column, row } = placeOf(square, side);
        return (
          mark && (
            <rect className={FILLS[mark]} height="1" key={square} width="1" x={column} y={row} />
          )
        );
      })}
      {readFen(fen).map(({ color, square, type }) => {
        const { column, row } = placeOf(square, side);
        const from = moved[square];
        const start = from && placeOf(from, side);
        const style: CSSProperties & { "--from"?: string } = start
          ? { "--from": `${start.column - column}px ${start.row - row}px` }
          : {};
        return (
          <image
            className={start ? "animate-slide" : undefined}
            height="1"
            href={pictureUrl(`pieces/${color}${type.toUpperCase()}`)}
            key={square}
            style={style}
            width="1"
            x={column}
            y={row}
          />
        );
      })}
      {arrows.map((move) => (
        <Arrow key={move} move={move} side={side} />
      ))}
      {mistake && <Mistake side={side} square={mistake} />}
    </svg>
  );
}
