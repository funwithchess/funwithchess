export type Side = "b" | "w";

export interface BoardPiece {
  color: Side;
  /** Stays the same while the piece moves, so it slides instead of being redrawn. */
  id: string;
  square: string;
  type: string;
}

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];

export function readFen(fen: string): Array<Omit<BoardPiece, "id">> {
  const rows = fen.split(" ")[0]?.split("/") ?? [];
  return rows.flatMap((row, fromTop) => {
    let file = 0;
    return row.split("").flatMap((symbol) => {
      if (/\d/.test(symbol)) {
        file += Number(symbol);
        return [];
      }
      const type = symbol.toLowerCase();
      const square = `${FILES[file] ?? ""}${8 - fromTop}`;
      file += 1;
      return [{ color: symbol === type ? "b" : "w", square, type }];
    });
  });
}

/** Matches the pieces of a new position with the ones already on the board. */
export function follow(before: Array<BoardPiece>, fen: string): Array<BoardPiece> {
  const left = [...before];
  const take = (matches: (piece: BoardPiece) => boolean): string | undefined => {
    const index = left.findIndex(matches);
    return index < 0 ? undefined : left.splice(index, 1)[0]?.id;
  };
  const placed = readFen(fen).map((piece) => ({
    ...piece,
    id: take(
      ({ color, square, type }) =>
        color === piece.color && type === piece.type && square === piece.square,
    ),
  }));
  return placed.map((piece) => ({
    ...piece,
    id:
      piece.id ??
      take(({ color, type }) => color === piece.color && type === piece.type) ??
      crypto.randomUUID(),
  }));
}

/** Column and row from the top left, as the player sees the board. */
export function placeOf(square: string, side: Side): { column: number; row: number } {
  const file = FILES.indexOf(square.charAt(0));
  const rank = Number(square.charAt(1)) - 1;
  return side === "w" ? { column: file, row: 7 - rank } : { column: 7 - file, row: rank };
}

export function squaresFor(side: Side): Array<string> {
  const squares = [8, 7, 6, 5, 4, 3, 2, 1].flatMap((rank) => FILES.map((file) => `${file}${rank}`));
  return side === "w" ? squares : squares.toReversed();
}
