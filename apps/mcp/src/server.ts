import type { Engine, PlayedGame } from "@chess/coach";
import {
  languageSchema,
  latestGames,
  readPgn,
  reviewGame,
  usernameSchema,
  writeLesson,
} from "@chess/coach";
import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

const GAMES = 10;

const lessonSchema = z.object({
  bestMove: z.string(),
  consequence: z.string(),
  moveNumber: z.number(),
  playedMove: z.string(),
  position: z.string(),
  remedy: z.string().nullable(),
  reply: z.string().nullable(),
  rule: z.string(),
  title: z.string(),
});
const gameSchema = z.object({
  color: z.enum(["w", "b"]),
  endedAt: z.string(),
  id: z.string(),
  result: z.enum(["win", "loss", "draw"]),
  timeClass: z.string(),
});

export interface McpOptions {
  engine: Engine;
  games?: (username: string, count: number) => Promise<Array<PlayedGame>>;
}

function answer<T extends Record<string, unknown>>(
  data: T,
): { content: Array<{ text: string; type: "text" }>; structuredContent: T } {
  return { content: [{ text: JSON.stringify(data), type: "text" }], structuredContent: data };
}

export function createMcpServer({ engine, games = latestGames }: McpOptions): McpServer {
  const server = new McpServer({ name: "chess-for-fun", version: "0.0.0" });
  const annotations = { openWorldHint: true, readOnlyHint: true };

  server.registerTool(
    "list_games",
    {
      annotations,
      description: "List a player's latest public Chess.com games, newest first.",
      inputSchema: z.object({ username: usernameSchema }),
      outputSchema: z.object({ games: z.array(gameSchema) }),
    },
    async ({ username }) => {
      const found = await games(username, GAMES);
      return answer({
        games: found.map(({ color, endedAt, id, result, timeClass }) => ({
          color,
          endedAt: new Date(endedAt).toISOString(),
          id,
          result,
          timeClass,
        })),
      });
    },
  );

  server.registerTool(
    "review_game",
    {
      annotations,
      description:
        "Find up to three mistakes worth learning from in a Chess.com game. Every fact was checked by Stockfish: do not add chess facts of your own.",
      inputSchema: z.object({
        gameId: z
          .string()
          .optional()
          .describe("An id from list_games. The latest game when omitted."),
        language: languageSchema.default("en").describe("The language of the lessons."),
        username: usernameSchema,
      }),
      outputSchema: z.object({ gameId: z.string(), lessons: z.array(lessonSchema) }),
    },
    async ({ gameId, language, username }) => {
      const found = await games(username, GAMES);
      const game = gameId ? found.find(({ id }) => id === gameId) : found[0];
      if (!game) {
        return {
          content: [{ text: "No such game among the latest ones.", type: "text" }],
          isError: true,
        };
      }
      const { moments } = await reviewGame(engine, readPgn(game.pgn), { color: game.color });
      const lessons = moments.map((moment) => {
        const { consequence, remedy, rule, title } = writeLesson(moment, language);
        return {
          bestMove: moment.best.san,
          consequence,
          moveNumber: moment.moveNumber,
          playedMove: moment.played.san,
          position: moment.fen,
          remedy,
          reply: moment.reply?.san ?? null,
          rule,
          title,
        };
      });
      return answer({ gameId: game.id, lessons });
    },
  );

  return server;
}
