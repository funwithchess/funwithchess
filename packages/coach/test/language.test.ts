import { expect, it } from "vitest";
import { describeMove, pickLanguage } from "../src/index.ts";

it("finds the first language we speak, and English when there is none", () => {
  expect(pickLanguage(["fr-CA", "es-MX", "en"])).toBe("es");
  expect(pickLanguage(["pt-PT"])).toBe("pt-BR");
  expect(pickLanguage(["en-GB;q=0.9"])).toBe("en");
  expect(pickLanguage(["de"])).toBe("en");
  expect(pickLanguage([""])).toBe("en");
});

it("says who moved, which changes the verb in Spanish", () => {
  const fen = "r1bqk2r/pppp1ppp/2n2n2/2b1p1N1/2B1P3/3P4/PPP2PPP/RNBQK2R w KQkq - 0 1";
  expect(describeMove(fen, "c4f7", "es", "you")).toBe("capturaste el peón en f7");
  expect(describeMove(fen, "c4f7", "es", "coach")).toBe("capturó el peón en f7");
  expect(describeMove(fen, "e1g1", "es", "coach")).toBe("enrocó");
});
