import { cn } from "cn";
import type { ReactElement } from "react";
import type { CoachName } from "../drawings/index.ts";

export type { CoachName };

type PictureName =
  | `coaches/${CoachName}`
  | `pieces/${"b" | "w"}${"B" | "K" | "N" | "P" | "Q" | "R"}`;

const urls = import.meta.glob<string>("../drawings/{coaches,pieces}/*.svg", {
  eager: true,
  import: "default",
  query: "?url&no-inline",
});

export function pictureUrl(name: string): string {
  const url = urls[`../drawings/${name}.svg`];
  if (!url) {
    throw new Error(`No picture ${name}.svg`);
  }
  return url;
}

/** A still drawing loaded as a file, for pages that must arrive light. The moving ones are in `drawing.tsx`. */
export function Picture({
  className,
  isLazy = false,
  name,
}: {
  className?: string;
  /** Waits until the picture is near the screen. */
  isLazy?: boolean;
  name: PictureName;
}): ReactElement {
  return (
    <img alt="" className={cn("block", className)} height={96} src={pictureUrl(name)} width={96} />
  );
}
