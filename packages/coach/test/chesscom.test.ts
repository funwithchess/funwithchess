import { describe, expect, it } from "vitest";
import { countryOf, latestGames, PlayerNotFound, SourceUnavailable } from "../src/index.ts";

const player = (username: string, result: string) => ({ rating: 900, result, username });
const game = (id: number, extra: object = {}) => ({
  black: player("Rival", "checkmated"),
  end_time: id,
  pgn: "1. e4 e5",
  rules: "chess",
  time_class: "rapid",
  time_control: "600+5",
  url: `https://www.chess.com/game/live/${id}`,
  white: player("Ana_1", "win"),
  ...extra,
});

const months: Record<string, Array<object>> = {
  "11": [game(1), game(2)],
  "12": [
    game(3, { rules: "chess960" }),
    game(4, { black: player("ana_1", "resigned"), white: player("Rival", "win") }),
  ],
};

const serve = (url: string): Promise<Response> => {
  const month = url.split("/").at(-1) ?? "";
  const archives = Object.keys(months).map(
    (m) => `https://api.chess.com/pub/player/ana_1/games/2026/${m}`,
  );
  return Promise.resolve(
    Response.json(month === "archives" ? { archives } : { games: months[month] }),
  );
};

const answer = (status: number) => () => Promise.resolve(new Response(null, { status }));

describe("latestGames", () => {
  it("returns the newest standard games from the player's side", async () => {
    const games = await latestGames("ana_1", 2, serve);
    expect(games.map(({ color, endedAt, result }) => ({ color, endedAt, result }))).toEqual([
      { color: "b", endedAt: 4000, result: "loss" },
      { color: "w", endedAt: 2000, result: "win" },
    ]);
  });

  it("reads the start and the number of moves from the game itself", async () => {
    const pgn = `[Event "Live 9. Chess"]
[UTCDate "2026.12.31"]
[UTCTime "03:10:05"]

1. e4 {[%clk 0:10:03.1]} 1... e5 {[%clk 0:09:58]} 2. Nf3 {see 40. here} 1-0`;
    const get = (url: string): Promise<Response> =>
      url.endsWith("archives")
        ? serve(url)
        : Promise.resolve(Response.json({ games: [game(9, { pgn })] }));
    await expect(latestGames("ana_1", 1, get)).resolves.toMatchObject([
      {
        moves: 2,
        opponent: "Rival",
        opponentRating: 900,
        startedAt: Date.UTC(2026, 11, 31, 3, 10, 5),
        timeControl: "600+5",
      },
    ]);
  });

  it("tells a missing player from a site that is down", async () => {
    await expect(latestGames("ana_1", 1, answer(404))).rejects.toBeInstanceOf(PlayerNotFound);
    await expect(latestGames("ana_1", 1, answer(503))).rejects.toBeInstanceOf(SourceUnavailable);
    await expect(
      latestGames("ana_1", 1, () => Promise.reject(new TypeError("offline"))),
    ).rejects.toBeInstanceOf(SourceUnavailable);
  });

  it("refuses a name that could change the address", async () => {
    await expect(latestGames("../x", 1, serve)).rejects.toThrow();
  });
});

const from = (country: string) => () => Promise.resolve(Response.json({ country }));

it("reads the country from a player's page", async () => {
  await expect(countryOf("ana_1", from("https://api.chess.com/pub/country/BR"))).resolves.toBe(
    "BR",
  );
  await expect(countryOf("ana_1", from("https://api.chess.com/x"))).resolves.toBeNull();
});
