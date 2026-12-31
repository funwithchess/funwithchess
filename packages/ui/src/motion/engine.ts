/** Offsets are in the drawing's own grid. `d` is how much of a line is drawn, from 0 to 1. */
export interface Pose {
  d?: number;
  k?: number;
  o?: number;
  r?: number;
  s?: number;
  sx?: number;
  sy?: number;
  x?: number;
  y?: number;
}

export interface PartMotion {
  /** When the part starts, in ms. */
  at?: number;
  /** Time, pose and easing. The first and last poses are the resting drawing. */
  keys: Array<Array<number | Pose | string>>;
  /** The joint: a share of the part's own box, or a point in the drawing's grid. */
  pivot?: Array<number> | { x: number; y: number };
}

/** One entry per `data-part` of the drawing. */
export type Recipe = Record<string, PartMotion>;

const CENTER = [0.5, 0.5];

export function prefersStill(): boolean {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function toKeyframe(key: PartMotion["keys"][number], total: number): Keyframe {
  const [time, pose, easing] = key;
  const {
    d = 1,
    k = 0,
    o = 1,
    r = 0,
    s = 1,
    sx = s,
    sy = s,
    x = 0,
    y = 0,
  } = typeof pose === "object" ? pose : {};
  return {
    easing: typeof easing === "string" ? easing : "linear",
    offset: Number(time) / total,
    opacity: o,
    strokeDashoffset: 1 - d,
    transform: `translate(${x}px,${y}px) rotate(${r}deg) skewY(${k}deg) scale(${sx},${sy})`,
  };
}

function animatePart(root: Element, name: string, motion: PartMotion): Animation | null {
  const part = root.querySelector<SVGElement>(`[data-part="${name}"]`);
  const total = Number(motion.keys.at(-1)?.[0] ?? 0);
  if (!part || total === 0) {
    return null;
  }
  const { pivot = CENTER } = motion;
  part.style.transformBox = Array.isArray(pivot) ? "fill-box" : "view-box";
  part.style.transformOrigin = Array.isArray(pivot)
    ? pivot.map((share) => `${share * 100}%`).join(" ")
    : `${pivot.x}px ${pivot.y}px`;
  const isDrawn = motion.keys.some(([, pose]) => typeof pose === "object" && pose.d !== undefined);
  if (isDrawn) {
    part.querySelector("path")?.setAttribute("pathLength", "1");
    part.style.strokeDasharray = "1 1.2";
  }
  const animation = part.animate(
    motion.keys.map((key) => toKeyframe(key, total)),
    { delay: motion.at ?? 0, duration: total },
  );
  animation.addEventListener("finish", () => {
    part.style.strokeDasharray = "";
  });
  return animation;
}

const moving = new WeakSet<Element>();

/** Plays once. Calling it again while the drawing moves does nothing, so quick hovers never jump. */
export async function play(root: Element, recipe: Recipe): Promise<void> {
  if (prefersStill() || moving.has(root)) {
    return;
  }
  moving.add(root);
  const animations = Object.entries(recipe).flatMap(
    ([name, motion]) => animatePart(root, name, motion) ?? [],
  );
  // An animation is cancelled when its drawing leaves the page.
  await Promise.allSettled(animations.map(({ finished }) => finished));
  moving.delete(root);
}

/** Repeats until the signal aborts, with a rest between turns. */
export async function loop(
  root: Element,
  recipe: Recipe,
  signal: AbortSignal,
  rest = 200,
): Promise<void> {
  if (signal.aborted || prefersStill()) {
    return;
  }
  await play(root, recipe);
  await new Promise((resolve) => {
    setTimeout(resolve, rest);
  });
  await loop(root, recipe, signal, rest);
}
