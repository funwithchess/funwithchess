import type { Ply } from "@chess/coach";
import { useEffect, useState } from "react";
import type { Subject } from "./analysis.ts";
import { tryMove } from "./analysis.ts";

interface Place {
  /** Moves of the game already played. */
  at: number;
  /** Moves the person tried from there. */
  line: Array<Ply>;
}

/** Walks through a game, and off it when the person tries a move of their own. */
export function useWalk({ plies }: Subject["game"]) {
  const [{ at, line }, setWalk] = useState<Place>({ at: 0, line: [] });
  const last = line.at(-1) ?? plies[at - 1];
  const fen = last?.after ?? plies[0]?.before ?? "";
  const go = (ply: number): void => {
    setWalk({ at: Math.min(plies.length, Math.max(0, ply)), line: [] });
  };
  const attempt = (uci: string): void => {
    const ply = tryMove(fen, uci);
    if (line.length === 0 && plies[at]?.uci === ply.uci) {
      go(at + 1);
    } else {
      setWalk({ at, line: [...line, ply] });
    }
  };
  const back = (): void => {
    if (line.length > 0) {
      setWalk({ at, line: line.slice(0, -1) });
    } else {
      go(at - 1);
    }
  };
  const next = (): void => {
    if (line.length === 0) {
      go(at + 1);
    }
  };
  return { at, attempt, back, fen, go, last, line, next };
}

export type Walk = ReturnType<typeof useWalk>;

export function useArrowKeys({ back, next }: Pick<Walk, "back" | "next">): void {
  useEffect(() => {
    const press = (event: KeyboardEvent): void => {
      // A field uses the arrows for itself. So does the graph, which is one.
      const isField = document.activeElement?.matches("input, textarea");
      const step = { ArrowLeft: back, ArrowRight: next }[event.key];
      if (step && !isField) {
        event.preventDefault();
        step();
      }
    };
    globalThis.addEventListener("keydown", press);
    return () => {
      globalThis.removeEventListener("keydown", press);
    };
  }, [back, next]);
}
