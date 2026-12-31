import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, it, vi } from "vitest";

vi.stubGlobal("localStorage", { getItem: () => null });
const { openLanguage } = await import("../src/i18n/language.ts");
await openLanguage("pt-BR");
const { countryFrom } = await import("../src/lib/countries.ts");

it.each([
  ["BR", "Brasil"],
  ["MY", "Malásia"],
  ["XK", "Kosovo"],
  ["XE", "Inglaterra"],
  ["XS", "Escócia"],
  ["XW", "País de Gales"],
  ["XA", "Ilhas Canárias"],
  ["XB", "País Basco"],
  ["XC", "Catalunha"],
  ["XG", "Galiza"],
])("has a name and a flag for %s", (code, name) => {
  const country = countryFrom(code);
  expect(country?.name).toBe(name);
  expect(existsSync(fileURLToPath(country?.flag ?? ""))).toBe(true);
});

it("shows nothing for a player without a country", () => {
  expect(countryFrom("XX")).toBeNull();
});
