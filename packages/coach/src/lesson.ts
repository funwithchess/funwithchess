import { Chess } from "chess.js";
import type { Language } from "./language.ts";
import { ENGLISH } from "./lesson/en.ts";
import { SPANISH } from "./lesson/es.ts";
import { PORTUGUESE } from "./lesson/pt.ts";
import type { LessonText, Mover, TopicText } from "./lesson/text.ts";
import type { Moment, Topic } from "./moment.ts";
import { topicOf } from "./moment.ts";

const TEXTS: Record<Language, LessonText> = { en: ENGLISH, es: SPANISH, "pt-BR": PORTUGUESE };

export interface Lesson extends TopicText {
  /** What the opponent does to the played move, or what the player missed. */
  consequence: string;
  /** What the player did in the game, as "moved the rook to g8". */
  played: string;
  /** Why the best move works. `null` when there is nothing certain to say. */
  remedy: string | null;
  topic: Topic;
}

function consequence({ reason }: Moment, text: LessonText): string {
  switch (reason.kind) {
    case "mate":
      return text.matesYou(reason.in);
    case "fork":
      return text.attacksTogether(
        reason.by.piece,
        reason.targets.map(({ piece }) => piece),
      );
    case "loose":
      return text.capturesYours(reason.lost.piece, reason.lost.square);
    case "trade":
      return text.badTrade(reason.lost.square);
    case "missed-mate":
      return text.hadMate(reason.in);
    case "missed-win":
      return text.wasLoose(reason.won.piece, reason.won.square);
  }
}

function remedy({ remedy: found }: Moment, text: LessonText): string | null {
  switch (found.kind) {
    case "defends":
      return text.defends(found.with.piece, found.square);
    case "moves-away":
      return text.leavesDanger(found.piece);
    case "captures":
      return text.capturesTheirs(found.piece);
    case "mates":
      return text.isMate;
    case "other":
      return null;
  }
}

/** Words, not notation: "Rg8" is a rook in English and a king in Portuguese. */
export function describeMove(fen: string, uci: string, language: Language, who: Mover): string {
  const text = TEXTS[language];
  const move = new Chess(fen).move(uci);
  if (move.san.startsWith("O-O")) {
    return text.castled(who);
  }
  return move.captured
    ? text.took(who, move.captured, move.to)
    : text.moved(who, move.piece, move.to);
}

/** What a subject is about, for a page that shows it without a position. */
export const topicText = (topic: Topic, language: Language): TopicText =>
  TEXTS[language].topics[topic];

/** Turns the facts of a moment into words. It never adds a fact of its own. */
export function writeLesson(moment: Moment, language: Language): Lesson {
  const text = TEXTS[language];
  const topic = topicOf(moment);
  return {
    ...text.topics[topic],
    consequence: consequence(moment, text),
    played: describeMove(moment.fen, moment.played.uci, language, "you"),
    remedy: remedy(moment, text),
    topic,
  };
}
