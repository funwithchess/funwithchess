import { cn } from "cn";
import type { ReactElement } from "react";
import { useEffect, useRef } from "react";
import type { CoachName, IconName, SceneName } from "../drawings/index.ts";
import { coachSvg, iconSvg, pieceSvg, sceneSvg } from "../drawings/index.ts";
import type { Recipe } from "../motion/engine.ts";
import { loop, play } from "../motion/engine.ts";
import { iconRecipes } from "../motion/icon-recipes.ts";
import { sceneRecipes } from "../motion/scene-recipes.ts";

export type { CoachName, IconName, SceneName };

const HOSTS = "button, a, label";

type Playing = "arrive" | "loop" | "touch";

function useMotion(recipe: Recipe, playing: Playing): React.RefObject<HTMLSpanElement | null> {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) {
      return;
    }
    const stop = new AbortController();
    const { signal } = stop;
    if (playing === "loop") {
      void loop(root, recipe, signal);
      return () => {
        stop.abort();
      };
    }
    if (playing === "arrive") {
      void play(root, recipe);
    }
    const host = root.closest(HOSTS) ?? root;
    for (const event of ["pointerenter", "focusin", "click"]) {
      host.addEventListener(event, () => void play(root, recipe), { signal });
    }
    return () => {
      stop.abort();
    };
  }, [playing, recipe]);
  return ref;
}

// The drawings are files of this package, never input from a person.
const inline = (svg: string): { __html: string } => ({ __html: svg });

/** A small layered icon. It plays when its button is hovered, focused or pressed. */
export function Icon({
  className,
  name,
  playing = "touch",
}: {
  className?: string;
  name: IconName;
  playing?: Playing;
}): ReactElement {
  const ref = useMotion(iconRecipes[name], playing);
  return (
    <span
      aria-hidden
      className={cn("drawing", name === "acerto" && "drawing-success", className)}
      dangerouslySetInnerHTML={inline(iconSvg(name))}
      ref={ref}
    />
  );
}

/** A page state. Loading scenes repeat; empty and error scenes play once. */
export function Scene({ className, name }: { className?: string; name: SceneName }): ReactElement {
  const ref = useMotion(sceneRecipes[name], name.startsWith("carregar") ? "loop" : "arrive");
  return (
    <span
      aria-hidden
      className={cn("drawing", className)}
      dangerouslySetInnerHTML={inline(sceneSvg(name))}
      ref={ref}
    />
  );
}

export function Coach({ className, name }: { className?: string; name: CoachName }): ReactElement {
  return (
    <span
      aria-hidden
      className={cn("drawing overflow-hidden rounded-xl", className)}
      dangerouslySetInnerHTML={inline(coachSvg(name))}
    />
  );
}

export function Piece({
  className,
  color,
  type,
}: {
  className?: string;
  color: "b" | "w";
  type: string;
}): ReactElement {
  return (
    <span
      aria-hidden
      className={cn("drawing", className)}
      dangerouslySetInnerHTML={inline(pieceSvg(color, type))}
    />
  );
}
