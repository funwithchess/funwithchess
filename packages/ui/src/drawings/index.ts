import type { iconRecipes } from "../motion/icon-recipes.ts";
import type { sceneRecipes } from "../motion/scene-recipes.ts";

export type IconName = keyof typeof iconRecipes;
export type SceneName = keyof typeof sceneRecipes;
export type CoachName = "capablanca" | "lasker" | "menchik" | "morphy";

const files = import.meta.glob<string>("./*/*.svg", {
  eager: true,
  import: "default",
  query: "?raw",
});

function drawing(folder: string, name: string): string {
  const svg = files[`./${folder}/${name}.svg`];
  if (!svg) {
    throw new Error(`No drawing ${folder}/${name}.svg`);
  }
  return svg;
}

export const iconSvg = (name: IconName): string => drawing("icons", name);
export const sceneSvg = (name: SceneName): string => drawing("scenes", name);
export const coachSvg = (name: CoachName): string => drawing("coaches", name);
export const pieceSvg = (color: "b" | "w", type: string): string =>
  drawing("pieces", color + type.toUpperCase());
