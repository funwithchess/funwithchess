export type Score = { kind: "cp"; value: number } | { kind: "mate"; value: number };

/** One continuation, scored for the side to move. Moves are in UCI notation. */
export interface Line {
  moves: Array<string>;
  score: Score;
}

export interface Limits {
  /** Positions to search. Counting nodes, not time, gives slow devices the same answer. */
  nodes: number;
  lines: number;
}

export interface Engine {
  analyse(fen: string, limits: Limits): Promise<Array<Line>>;
  close(): void;
}

const WIN_CURVE = 0.00368208;

/** Chance of winning, 0 to 100, for the side the score belongs to. Uses the Lichess curve. */
export function winChance(score: Score): number {
  if (score.kind === "mate") {
    return score.value > 0 ? 100 : 0;
  }
  return 100 / (1 + Math.exp(-WIN_CURVE * score.value));
}
