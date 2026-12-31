import { Chess } from "chess.js";
import { afterAll, describe, expect, it } from "vitest";
import { createProcessEngine } from "../src/engine/process.ts";
import { createPool, readPgn, reviewGame, writeLesson } from "../src/index.ts";
import type { Color, Moment } from "../src/index.ts";

const engine = createPool(2, createProcessEngine);
afterAll(() => {
  engine.close();
});

async function momentsOf(moves: string, color: Color): Promise<Array<Moment>> {
  const chess = new Chess();
  for (const move of moves.split(" ")) {
    chess.move(move);
  }
  const { moments } = await reviewGame(engine, readPgn(chess.pgn()), { color });
  return moments;
}

describe("reviewGame", () => {
  it("explains an ignored knight fork as a threat the player did not see", async () => {
    const [moment] = await momentsOf("e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 Ng5 h6", "b");
    expect(moment).toMatchObject({
      best: { san: "O-O" },
      played: { san: "h6" },
      reason: { by: { piece: "n", square: "f7" }, kind: "fork" },
      remedy: { kind: "defends", square: "f7", with: { piece: "r", square: "f8" } },
      reply: { san: "Nxf7" },
      threatened: true,
    });
    expect(moment && writeLesson(moment, "pt-BR")).toMatchObject({
      consequence: "O cavalo dele ataca sua dama e sua torre ao mesmo tempo.",
      remedy: "Agora a torre também defende f7.",
      topic: "threats",
    });
    expect(moment && writeLesson(moment, "en")).toMatchObject({
      consequence: "Their knight attacks your queen and your rook at the same time.",
      played: "moved the pawn to h6",
      remedy: "Now the rook defends f7 too.",
    });
    expect(moment && writeLesson(moment, "es")).toMatchObject({
      consequence: "El caballo rival ataca tu dama y tu torre al mismo tiempo.",
      played: "moviste el peón a h6",
      remedy: "Ahora la torre también defiende f7.",
    });
  });

  it("explains a missed mate threat", async () => {
    const [moment] = await momentsOf("e4 e5 Bc4 Nc6 Qh5 Nf6", "b");
    expect(moment).toMatchObject({
      reason: { in: 1, kind: "mate" },
      reply: { san: "Qxf7#" },
      threatened: true,
    });
  });

  it("explains a piece left without defence", async () => {
    const [moment] = await momentsOf("e4 e5 Nf3 Nc6 Bb5 a6 a3", "w");
    expect(moment).toMatchObject({
      reason: { kind: "loose", lost: { piece: "b", square: "b5" } },
      reply: { san: "axb5" },
    });
  });

  it("explains a piece given for a pawn as a bad trade", async () => {
    const [moment] = await momentsOf("e4 e5 Nf3 Nc6 Bc4 Nf6 O-O Nxe4 Re1 Nf6 d3 Qe7 Bxf7+", "w");
    expect(moment).toMatchObject({ played: { san: "Bxf7+" }, reason: { kind: "trade" } });
  });

  it("does not call an even trade a loss", async () => {
    const moments = await momentsOf("e4 e5 d4 exd4 Qxd4 Qf6 Nf3 Qxd4 Nxd4 Bc5 Nb5", "b");
    expect(moments.map(({ played }) => played.san)).not.toContain("Qxd4");
  });

  it("stays quiet about a game without a visible mistake", async () => {
    await expect(momentsOf("e4 e5 Nf3 d6 Bc4 Bg4 Nc3 Nf6", "b")).resolves.toEqual([]);
    await expect(momentsOf("e4 e5 Nf3 Nc6 Bb5 a6 Bf1", "w")).resolves.toEqual([]);
  });

  it("gives the same answer whatever the number of engines", async () => {
    const single = createPool(1, createProcessEngine);
    const game = readPgn("1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. d3 Nf6 5. Ng5 h6");
    const [one, two] = await Promise.all([
      reviewGame(single, game, { color: "b" }),
      reviewGame(engine, game, { color: "b" }),
    ]);
    single.close();
    expect(one).toEqual(two);
  });
});
