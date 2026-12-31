import { createContext, useContext } from "react";
import type { Side } from "./board-pieces.ts";

/** Words only a screen reader says. The app gives them, in the language of the person. */
export interface Labels {
  board: Record<Side, string>;
  close: string;
  code: string;
  digit: (place: number, total: number) => string;
  /** By colour, then by the letter of the piece. */
  pieces: Record<Side, Record<string, string>>;
}

const LabelsContext = createContext<Labels | null>(null);

export const LabelsProvider = LabelsContext.Provider;

export function useLabels(): Labels {
  const labels = useContext(LabelsContext);
  if (!labels) {
    throw new Error("A component with labels needs a LabelsProvider above it");
  }
  return labels;
}
