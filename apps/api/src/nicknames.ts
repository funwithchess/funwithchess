import { randomInt } from "node:crypto";
import type { Language } from "@chess/coach";

export const PIECES = ["p", "n", "b", "r", "q", "k"] as const;
export type NicknamePiece = (typeof PIECES)[number];

interface Words {
  join: (piece: string, quality: string) => string;
  names: Record<NicknamePiece, string>;
  /** For the pieces, and for the queen and the rook where those are feminine. */
  qualities: ReadonlyArray<readonly [string, string]>;
}

const same = (word: string): [string, string] => [word, word];

const WORDS: Record<Language, Words> = {
  en: {
    join: (piece, quality) => `${quality} ${piece}`,
    names: { b: "Bishop", k: "King", n: "Knight", p: "Pawn", q: "Queen", r: "Rook" },
    qualities: [
      same("Attentive"),
      same("Brave"),
      same("Calm"),
      same("Clever"),
      same("Curious"),
      same("Discreet"),
      same("Dreamy"),
      same("Generous"),
      same("Patient"),
      same("Quick"),
      same("Quiet"),
      same("Serene"),
      same("Stubborn"),
      same("Wandering"),
    ],
  },
  es: {
    join: (piece, quality) => `${piece} ${quality}`,
    names: { b: "Alfil", k: "Rey", n: "Caballo", p: "Peón", q: "Dama", r: "Torre" },
    qualities: [
      ["Atento", "Atenta"],
      ["Curioso", "Curiosa"],
      ["Discreto", "Discreta"],
      ["Generoso", "Generosa"],
      same("Hábil"),
      ["Ligero", "Ligera"],
      same("Paciente"),
      ["Sereno", "Serena"],
      ["Soñador", "Soñadora"],
      ["Terco", "Terca"],
      ["Tranquilo", "Tranquila"],
      same("Valiente"),
      ["Viajero", "Viajera"],
      ["Vivo", "Viva"],
    ],
  },
  "pt-BR": {
    join: (piece, quality) => `${piece} ${quality}`,
    names: { b: "Bispo", k: "Rei", n: "Cavalo", p: "Peão", q: "Dama", r: "Torre" },
    qualities: [
      ["Atento", "Atenta"],
      ["Calmo", "Calma"],
      ["Curioso", "Curiosa"],
      ["Discreto", "Discreta"],
      ["Esperto", "Esperta"],
      ["Generoso", "Generosa"],
      ["Ligeiro", "Ligeira"],
      same("Paciente"),
      ["Sereno", "Serena"],
      ["Sonhador", "Sonhadora"],
      ["Teimoso", "Teimosa"],
      ["Tranquilo", "Tranquila"],
      same("Valente"),
      same("Viajante"),
    ],
  },
};

export interface Nickname {
  nickname: string;
  piece: NicknamePiece;
}

/** Names come from a list, so nobody can write something that others must read. */
export function inventNickname(language: Language, previous?: string): Nickname {
  const { join, names, qualities } = WORDS[language];
  const piece = PIECES[randomInt(PIECES.length)] ?? "p";
  const isFeminine = piece === "q" || piece === "r";
  const quality = qualities[randomInt(qualities.length)]?.[isFeminine ? 1 : 0] ?? "";
  const nickname = join(names[piece], quality);
  return nickname === previous ? inventNickname(language, previous) : { nickname, piece };
}
