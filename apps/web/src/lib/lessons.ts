import type { Progress, SavedLesson, Topic } from "@chess/coach";
import { topicOf } from "@chess/coach";

const byDue = (a: SavedLesson, b: SavedLesson): number =>
  (a.recall.due ?? Number.POSITIVE_INFINITY) - (b.recall.due ?? Number.POSITIVE_INFINITY) || 0;

/** The person's lessons by subject. In each one, the next to come back is first. */
export function byTopic({ lessons }: Progress): Map<Topic, Array<SavedLesson>> {
  const found = Map.groupBy(lessons, ({ moment }) => topicOf(moment));
  for (const mine of found.values()) {
    mine.sort(byDue);
  }
  return found;
}

/** The subject of at least two mistakes that are not learned yet. One alone is not a habit. */
export function habit(progress: Progress): { lessons: Array<SavedLesson>; topic: Topic } | null {
  const unlearned = progress.lessons.filter(({ recall }) => recall.due !== null);
  const [most] = [...byTopic({ ...progress, lessons: unlearned })].toSorted(
    ([, a], [, b]) => b.length - a.length,
  );
  return most && most[1].length > 1 ? { lessons: most[1], topic: most[0] } : null;
}

export const isLearned = ({ recall }: SavedLesson): boolean => recall.due === null;
