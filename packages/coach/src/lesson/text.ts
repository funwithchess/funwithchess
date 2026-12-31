import type { Piece, Topic } from "../moment.ts";

/** Who made the move that is told. Spanish verbs change with it. */
export type Mover = "coach" | "you";

export interface TopicText {
  question: string;
  rule: string;
  title: string;
}

/** The sentences of a lesson. Each one states a fact it is given and nothing else. */
export interface LessonText {
  attacksTogether: (by: Piece, targets: Array<Piece>) => string;
  badTrade: (square: string) => string;
  capturesTheirs: (piece: Piece) => string;
  capturesYours: (piece: Piece, square: string) => string;
  castled: (who: Mover) => string;
  defends: (by: Piece, square: string) => string;
  hadMate: (moves: number) => string;
  isMate: string;
  leavesDanger: (piece: Piece) => string;
  matesYou: (moves: number) => string;
  moved: (who: Mover, piece: Piece, square: string) => string;
  took: (who: Mover, piece: Piece, square: string) => string;
  topics: Record<Topic, TopicText>;
  wasLoose: (piece: Piece, square: string) => string;
}

export const upperFirst = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
