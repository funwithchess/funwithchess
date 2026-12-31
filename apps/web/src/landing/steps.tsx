import { BoardPicture } from "@chess/ui/components/board-picture";
import type { ReactElement, ReactNode } from "react";
import type { LandingText } from "./text/pt.ts";

const BEFORE = "r1bqk2r/pppp1ppp/2n2n2/2b1p1N1/2B1P3/3P4/PPP2PPP/RNBQK2R";
const CASTLED = "r1bq1rk1/pppp1ppp/2n2n2/2b1p1N1/2B1P3/3P4/PPP2PPP/RNBQK2R";

/** How many of the days in the picture are already behind. */
const DONE = 2;

function Step({
  children,
  text,
  title,
}: {
  children: ReactNode;
  text: string;
  title: string;
}): ReactElement {
  return (
    <li>
      {children}
      <h3 className="mt-4 text-xl font-bold">{title}</h3>
      <p className="mt-1 text-muted-foreground">{text}</p>
    </li>
  );
}

function Calendar({ returns }: { returns: Array<string> }): ReactElement {
  return (
    <div
      aria-hidden
      className="grid aspect-square content-center gap-2 rounded-md bg-secondary px-8 font-semibold"
    >
      {returns.map((name, i) => (
        <span
          className="flex min-h-12 items-center justify-between rounded-md bg-card px-4"
          key={name}
        >
          {name}
          {i < DONE && <span className="text-success-text">✓</span>}
        </span>
      ))}
    </div>
  );
}

export function Steps({ text }: { text: LandingText["steps"] }): ReactElement {
  return (
    <ol className="mt-8 grid gap-10 md:grid-cols-3 md:gap-8">
      <Step {...text.think}>
        <BoardPicture fen={BEFORE} label={text.before} side="b" />
      </Step>
      <Step {...text.understand}>
        <BoardPicture
          arrows={["g8f7", "f8f7"]}
          fen={CASTLED}
          label={text.after}
          marks={{ e8: "good", g8: "good" }}
          moved={{ f8: "h8", g8: "e8" }}
          side="b"
        />
      </Step>
      <Step {...text.remember}>
        <Calendar returns={text.returns} />
      </Step>
    </ol>
  );
}
