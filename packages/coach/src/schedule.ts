const DAY = 86_400_000;
const INTERVALS = [1, 3, 7, 21];

export interface Recall {
  /** When the lesson comes back, in epoch ms. `null` once it is learned. */
  due: number | null;
  step: number;
}

export function firstRecall(now: number): Recall {
  return { due: now + DAY, step: 0 };
}

/** A remembered lesson waits longer; a forgotten one comes back tomorrow. */
export function nextRecall(recall: Recall, remembered: boolean, now: number): Recall {
  if (!remembered) {
    return firstRecall(now);
  }
  const step = recall.step + 1;
  const days = INTERVALS[step];
  return { due: days === undefined ? null : now + days * DAY, step };
}
