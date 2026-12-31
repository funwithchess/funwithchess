import type { Language } from "@chess/coach";
import { pickLanguage } from "@chess/coach";

/** The app sends the chosen language here. Any other client sends its own list. */
export const languageOf = ({ headers }: Request): Language =>
  pickLanguage((headers.get("accept-language") ?? "").split(","));
