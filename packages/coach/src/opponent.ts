import type { Line } from "./engine/engine.ts";

export const LEVELS = ["easy", "medium", "firm"] as const;
export type Level = (typeof LEVELS)[number];

/** How many centipawns worse a move may be before this level rarely plays it.
 * Measured on 160 real positions: 104, 61 and 26 centipawns lost per move. */
const TOLERANCE: Record<Level, number> = { easy: 200, firm: 40, medium: 100 };
const MATE = 3000;

/** Searches wide and shallow: the choice among good and bad moves is what makes the level. */
export const OPPONENT_LIMITS = { lines: 30, nodes: 40_000 };

const worth = ({ score: { kind, value } }: Line): number =>
  kind === "cp" ? value : Math.sign(value) * MATE;

/** Picks one of the engine's moves. Worse moves are less likely, more so at a firmer level. */
export function chooseMove(lines: Array<Line>, level: Level, random: () => number): string | null {
  const best = Math.max(...lines.map(worth));
  const weighed = lines.flatMap((line) => {
    const [move] = line.moves;
    return move ? [{ move, weight: Math.exp((worth(line) - best) / TOLERANCE[level]) }] : [];
  });
  let left = random() * weighed.reduce((sum, { weight }) => sum + weight, 0);
  for (const { move, weight } of weighed) {
    left -= weight;
    if (left <= 0) {
      return move;
    }
  }
  return weighed[0]?.move ?? null;
}
