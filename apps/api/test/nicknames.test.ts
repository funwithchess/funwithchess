import { expect, it } from "vitest";
import { inventNickname } from "../src/nicknames.ts";

const many = (language: "en" | "es" | "pt-BR") =>
  Array.from({ length: 300 }, () => inventNickname(language));

it("agrees with the piece in Spanish and Portuguese", () => {
  for (const { nickname } of [...many("es"), ...many("pt-BR")]) {
    expect(nickname).not.toMatch(/^(Dama|Torre) \S+(?:o|dor)$/);
    expect(nickname).not.toMatch(/^(Alfil|Rey|Caballo|Peón|Bispo|Rei|Cavalo|Peão) \S+[^e]a$/);
  }
});

it("puts the quality first in English", () => {
  for (const { nickname } of many("en")) {
    expect(nickname).toMatch(/ (Bishop|King|Knight|Pawn|Queen|Rook)$/);
  }
});
