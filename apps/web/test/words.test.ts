import { beforeEach, expect, it, vi } from "vitest";

vi.stubGlobal("localStorage", { getItem: () => null });
vi.stubGlobal("navigator", { languages: ["es-MX"] });
const { openLanguage, t } = await import("../src/i18n/language.ts");
const { controlName, scoreName, startName, weekdays } = await import("../src/lib/words.ts");

beforeEach(async () => {
  await openLanguage("pt-BR");
});

it("says the time control as players do", () => {
  expect(
    ["600+5", "600", "30", "90+1", "1/86400", "1/259200", "-"].map((control) =>
      controlName(control),
    ),
  ).toEqual(["10 + 5", "10 min", "30 s", "1,5 + 1", "1 dia por lance", "3 dias por lance", null]);
});

it("names today and yesterday, and shows the year only when it changes", () => {
  const now = new Date(2026, 11, 31, 1, 0).getTime();
  const at = (...when: [number, number, number, number, number]): string =>
    startName(new Date(...when).getTime(), now);
  expect(at(2026, 11, 31, 0, 12)).toBe("hoje, 00:12");
  expect(at(2026, 11, 30, 0, 5)).toBe("ontem, 00:05");
  expect(at(2026, 11, 29, 23, 59)).toMatch(/^29 de dez\.?, 23:59$/);
  expect(at(2025, 0, 2, 9, 0)).toMatch(/2025, 09:00$/);
});

it("follows the language, and the country of the person inside it", async () => {
  await openLanguage("es");
  expect(controlName("1/259200")).toBe("3 días por jugada");
  // Mexico writes 1.5 where Spain writes 1,5.
  expect(controlName("90+1")).toBe("1.5 + 1");
  const start = new Date(2026, 11, 20, 18, 43).getTime();
  expect(startName(start, start + 3 * 86_400_000)).toBe("20 dic, 18:43");
  expect(weekdays().map(({ letter }) => letter)).toEqual(["L", "M", "M", "J", "V", "S", "D"]);
  await openLanguage("en");
  const evening = new Date(2026, 11, 20, 18, 43).getTime();
  expect(startName(evening, evening)).toMatch(/^today, 6:43\sPM$/);
  expect(controlName("1/86400")).toBe("1 day per move");
  expect([130, 0, -50].map((value) => scoreName({ kind: "cp", value }))).toEqual([
    "+1.3",
    "0.0",
    "-0.5",
  ]);
});

it("counts one and many in each language", async () => {
  const said: Array<Array<string>> = [];
  for (const language of ["pt-BR", "en", "es"] as const) {
    await openLanguage(language);
    said.push([1, 2].map((amount) => t().ranking.today(amount)));
  }
  expect(said).toEqual([
    ["mais 1 lição em 24 horas", "mais 2 lições em 24 horas"],
    ["1 more lesson in 24 hours", "2 more lessons in 24 hours"],
    ["1 lección más en 24 horas", "2 lecciones más en 24 horas"],
  ]);
});
