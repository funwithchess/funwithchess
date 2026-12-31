import type { PlayedGame } from "@chess/coach";
import { createPool } from "@chess/coach";
import { createProcessEngine } from "@chess/coach/process";
import { Client, InMemoryTransport } from "@modelcontextprotocol/client";
import { afterAll, expect, it } from "vitest";
import { createMcpServer } from "../src/server.ts";

const engine = createPool(2, createProcessEngine);
afterAll(() => {
  engine.close();
});

const game: PlayedGame = {
  accuracy: null,
  color: "b",
  endedAt: 0,
  id: "game-1",
  moves: 5,
  opponentRating: null,
  rating: null,
  startedAt: 0,
  timeControl: null,
  opponent: "rival",
  pgn: "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. d3 Nf6 5. Ng5 h6",
  result: "loss",
  timeClass: "rapid",
};

it("reviews the latest game for an agent", async () => {
  const [near, far] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: "test", version: "0" });
  const server = createMcpServer({ engine, games: () => Promise.resolve([game]) });
  await Promise.all([server.connect(far), client.connect(near)]);

  const result = await client.callTool({ arguments: { username: "ana_1" }, name: "review_game" });
  expect(result.structuredContent).toMatchObject({
    gameId: "game-1",
    lessons: [{ bestMove: "O-O", playedMove: "h6", reply: "Nxf7", title: "See the threat" }],
  });

  const missing = await client.callTool({
    arguments: { gameId: "x", username: "ana_1" },
    name: "review_game",
  });
  expect(missing.isError).toBe(true);
  await client.close();
});
