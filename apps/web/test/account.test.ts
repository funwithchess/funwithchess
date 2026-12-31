import { QueryClient } from "@tanstack/react-query";
import { expect, it, vi } from "vitest";

const items = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (key: string) => items.get(key) ?? null,
  setItem: (key: string, value: string) => void items.set(key, value),
});
vi.mock("../src/lib/api.ts", () => ({ api: null, serverUrl: null }));
const { deleteAccount } = await import("../src/lib/account.ts");
const { countries } = await import("../src/lib/countries.ts");
const { newTable, table } = await import("../src/lib/play.ts");

it("leaves no game with a coach and no opponents for the next person", async () => {
  table.set(newTable("lasker", "easy", "w"));
  countries.set({ someone: "BR" });
  await deleteAccount(new QueryClient());
  expect(table.get()).toBeNull();
  expect(countries.get()).toEqual({});
});
