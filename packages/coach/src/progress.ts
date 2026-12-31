import { z } from "zod";
import { usernameSchema } from "./chesscom.ts";
import { momentSchema } from "./moment.ts";

const MAX_LESSONS = 2000;
const MAX_REVIEWED = 5000;

const savedLessonSchema = z.object({
  id: z.string().max(200),
  moment: momentSchema,
  recall: z.object({ due: z.number().nullable(), step: z.number().int().min(0).max(4) }),
  savedAt: z.number(),
  /** When the schedule last changed. It decides which device is ahead. */
  updatedAt: z.number().default(0),
});

export const progressSchema = z.object({
  lessons: z.array(savedLessonSchema).max(MAX_LESSONS),
  /** Games whose review was finished. */
  reviewed: z.array(z.string().max(200)).max(MAX_REVIEWED),
  username: usernameSchema.nullable(),
  /** When the username last changed. Leaving a player is a change too. */
  usernameAt: z.number().default(0),
});

export type SavedLesson = z.infer<typeof savedLessonSchema>;
export type Progress = z.infer<typeof progressSchema>;

export const NO_PROGRESS: Progress = { lessons: [], reviewed: [], username: null, usernameAt: 0 };

/** Later wins. Data from before the dates existed falls back to the lesson that is further on. */
function isAhead(one: SavedLesson, other: SavedLesson): boolean {
  return one.updatedAt === other.updatedAt
    ? one.recall.step > other.recall.step
    : one.updatedAt > other.updatedAt;
}

/** Joins what two devices know. The order of the two does not change the lessons. */
export function mergeProgress(one: Progress, other: Progress): Progress {
  const lessons = new Map(one.lessons.map((lesson) => [lesson.id, lesson]));
  for (const lesson of other.lessons) {
    const known = lessons.get(lesson.id);
    if (!known || isAhead(lesson, known)) {
      lessons.set(lesson.id, lesson);
    }
  }
  const isOtherNewer =
    other.usernameAt > one.usernameAt ||
    (other.usernameAt === one.usernameAt && one.username === null);
  const { username, usernameAt } = isOtherNewer ? other : one;
  return {
    lessons: [...lessons.values()]
      .toSorted((a, b) => b.savedAt - a.savedAt || a.id.localeCompare(b.id))
      .slice(0, MAX_LESSONS),
    reviewed: [...new Set([...one.reviewed, ...other.reviewed])].slice(-MAX_REVIEWED),
    username,
    usernameAt,
  };
}

/** Lessons whose recall was due and moved forward since the last time we knew them. */
export function rememberedSince(before: Progress, after: Progress, now: number): Array<string> {
  const known = new Map(before.lessons.map(({ id, recall }) => [id, recall]));
  return after.lessons.flatMap(({ id, recall }) => {
    const previous = known.get(id);
    const wasDue = previous && previous.due !== null && previous.due <= now;
    return wasDue && recall.step > previous.step ? [id] : [];
  });
}
