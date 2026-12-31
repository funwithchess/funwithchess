import type { Piece } from "../moment.ts";
import type { LessonText } from "./text.ts";

const NAMES: Record<Piece, string> = {
  b: "bishop",
  k: "king",
  n: "knight",
  p: "pawn",
  q: "queen",
  r: "rook",
};

export const ENGLISH: LessonText = {
  attacksTogether: (by, targets) =>
    `Their ${NAMES[by]} attacks ${targets.map((piece) => `your ${NAMES[piece]}`).join(" and ")} at the same time.`,
  badTrade: (square) => `The trade on ${square} ends with you losing material.`,
  capturesTheirs: (piece) => `You capture their ${NAMES[piece]}.`,
  capturesYours: (piece, square) =>
    `They capture your ${NAMES[piece]} on ${square} and end up with more material.`,
  castled: () => "castled",
  defends: (by, square) => `Now the ${NAMES[by]} defends ${square} too.`,
  hadMate: (moves) =>
    moves === 1 ? "You had checkmate on this move." : `You had checkmate in ${moves} moves.`,
  isMate: "It is checkmate.",
  leavesDanger: (piece) => `The ${NAMES[piece]} gets out of danger.`,
  matesYou: (moves) =>
    moves === 1
      ? "They checkmate you on the next move."
      : `They force checkmate in ${moves} moves.`,
  moved: (_, piece, square) => `moved the ${NAMES[piece]} to ${square}`,
  took: (_, piece, square) => `captured the ${NAMES[piece]} on ${square}`,
  topics: {
    chances: {
      question: "Is any of their pieces undefended?",
      rule: "Before you move, look for their undefended pieces.",
      title: "Take the chance",
    },
    forks: {
      question: "Where could one of their pieces attack two of yours?",
      rule: "Watch the squares from where they attack two pieces.",
      title: "Double attack",
    },
    mates: {
      question: "Is there a check that decides the game?",
      rule: "Look at every check, yours and theirs.",
      title: "Checkmate",
    },
    safety: {
      question: "Which of your pieces is left undefended?",
      rule: "After your move, is every piece defended?",
      title: "Safe pieces",
    },
    threats: {
      question: "What does their last move threaten?",
      rule: "Before you move: what does their move attack?",
      title: "See the threat",
    },
    trades: {
      question: "Who comes out ahead in this trade?",
      rule: "Count the pieces before you trade.",
      title: "Count the trade",
    },
  },
  wasLoose: (piece, square) => `Their ${NAMES[piece]} on ${square} was not defended well enough.`,
};
