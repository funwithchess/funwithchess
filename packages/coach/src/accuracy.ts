import type { Color } from "./moment.ts";

export type Accuracy = Record<Color, number | null>;

const mean = (values: Array<number>): number =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

function spread(values: Array<number>): number {
  const middle = mean(values);
  return Math.sqrt(mean(values.map((value) => (value - middle) ** 2)));
}

/** From 0 to 100: how much of the winning chance a move kept. */
export function moveAccuracy(before: number, after: number): number {
  const kept = 103.1668 * Math.exp(-0.04354 * Math.max(0, before - after)) - 3.1669 + 1;
  return Math.min(100, Math.max(0, kept));
}

/**
 * How precise each side was. Follows https://lichess.org/page/accuracy: moves count more
 * when the game was swinging, and one bad move weighs more than one good move.
 * `whiteChances` starts with the position before the first move, which White plays.
 */
export function accuracyOf(whiteChances: Array<number>): Accuracy {
  const plies = whiteChances.length - 1;
  const size = Math.min(8, Math.max(2, Math.floor(plies / 10)));
  const moves = Array.from({ length: Math.max(0, plies) }, (_, i) => {
    const color: Color = i % 2 === 0 ? "w" : "b";
    const [before = 50, after = 50] = whiteChances.slice(i, i + 2);
    const start = Math.max(0, i + 2 - size);
    const around = whiteChances.slice(start, start + size);
    return {
      accuracy: color === "w" ? moveAccuracy(before, after) : moveAccuracy(after, before),
      color,
      weight: Math.min(12, Math.max(0.5, spread(around))),
    };
  });
  const sideOf = (color: Color): number | null => {
    const mine = moves.filter((move) => move.color === color);
    if (mine.length === 0) {
      return null;
    }
    const weight = mine.reduce((sum, move) => sum + move.weight, 0);
    const weighted = mine.reduce((sum, move) => sum + move.accuracy * move.weight, 0) / weight;
    const harmonic = 1 / mean(mine.map(({ accuracy }) => 1 / Math.max(1, accuracy)));
    return (weighted + harmonic) / 2;
  };
  return { b: sideOf("b"), w: sideOf("w") };
}
