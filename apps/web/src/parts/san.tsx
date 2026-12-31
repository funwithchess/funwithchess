import type { Color } from "@chess/coach";
import { Piece } from "@chess/ui/components/drawing";
import type { ReactElement } from "react";
import { t } from "../i18n/language.ts";

/** A move with a drawing for the piece, because its letter changes with the language. */
export function San({ color, san }: { color: Color; san: string }): ReactElement {
  const letters: Record<string, string> = t().letters;
  const piece = /^[KQRBN]/.exec(san)?.[0];
  const rest = (piece ? san.slice(1) : san).replace(
    /=([QRBN])/,
    (_, to: string) => `=${letters[to] ?? to}`,
  );
  return (
    <span className="inline-flex items-center gap-0.5 whitespace-nowrap">
      {piece && (
        <>
          <Piece
            className="size-5 flex-none rounded-sm dark:bg-board-light"
            color={color}
            type={piece.toLowerCase()}
          />
          <span className="sr-only">{letters[piece]}</span>
        </>
      )}
      {rest}
    </span>
  );
}
