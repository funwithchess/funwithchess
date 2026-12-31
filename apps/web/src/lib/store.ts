import type { Moment, Progress, Recall, SavedLesson } from "@chess/coach";
import {
  firstRecall,
  mergeProgress,
  nextRecall,
  NO_PROGRESS,
  progressSchema,
  usernameSchema,
} from "@chess/coach";
import { useSyncExternalStore } from "react";

const KEY = "chess-for-fun";

export type State = Progress;

export interface Store {
  /** Empties this browser. What an account keeps is not touched. */
  clear: () => void;
  finishGame: (id: string) => void;
  forgetPlayer: () => void;
  get: () => State;
  /** Adds what another device knows. */
  merge: (known: Progress) => void;
  recall: (id: string, remembered: boolean, now: number) => Recall | null;
  save: (moment: Moment, now: number) => void;
  setUsername: (username: string) => void;
  subscribe: (listener: () => void) => () => void;
}

function load(storage: Pick<Storage, "getItem" | "setItem">): State {
  const stored = storage.getItem(KEY);
  if (!stored) {
    return NO_PROGRESS;
  }
  try {
    return progressSchema.parse(JSON.parse(stored));
  } catch (error) {
    // Keep what we could not read, so a later version can still recover the lessons.
    storage.setItem(`${KEY}:unreadable`, stored);
    console.error("Saved lessons are unreadable", error);
    return NO_PROGRESS;
  }
}

const idOf = ({ fen, played }: Moment): string =>
  `${fen.split(" ").slice(0, 4).join("_").replaceAll("/", "-")}_${played.uci}`;

/** Everything works from this browser. An account only copies it to other devices. */
export function createStore(storage: Pick<Storage, "getItem" | "setItem">): Store {
  let state = load(storage);
  const listeners = new Set<() => void>();
  const set = (change: Partial<State>): void => {
    const next = { ...state, ...change };
    storage.setItem(KEY, JSON.stringify(next));
    state = next;
    for (const listener of listeners) {
      listener();
    }
  };

  return {
    clear: () => {
      set(NO_PROGRESS);
    },
    finishGame: (id) => {
      if (!state.reviewed.includes(id)) {
        set({ reviewed: [...state.reviewed, id] });
      }
    },
    forgetPlayer: () => {
      set({ username: null, usernameAt: Date.now() });
    },
    get: () => state,
    merge: (known) => {
      const merged = mergeProgress(state, known);
      if (JSON.stringify(merged) !== JSON.stringify(state)) {
        set(merged);
      }
    },
    recall: (id, remembered, now) => {
      const lesson = state.lessons.find((one) => one.id === id);
      const isDue = lesson?.recall.due !== null && lesson !== undefined && lesson.recall.due <= now;
      if (!isDue) {
        // Practising early is free: it does not move the schedule.
        return lesson?.recall ?? null;
      }
      const recall = nextRecall(lesson.recall, remembered, now);
      set({
        lessons: state.lessons.map((one) =>
          one.id === id ? { ...one, recall, updatedAt: now } : one,
        ),
      });
      return recall;
    },
    save: (moment, now) => {
      const id = idOf(moment);
      if (!state.lessons.some((one) => one.id === id)) {
        set({
          lessons: [
            { id, moment, recall: firstRecall(now), savedAt: now, updatedAt: now },
            ...state.lessons,
          ],
        });
      }
    },
    setUsername: (username) => {
      set({ username, usernameAt: Date.now() });
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export const store = createStore(localStorage);

/** Ignores a name that Chess.com could not have, so the app asks for it again. */
export function rememberPlayer(typed: string): void {
  const username = usernameSchema.safeParse(typed);
  if (username.success) {
    store.setUsername(username.data);
  }
}

export function useStore(): State {
  return useSyncExternalStore(store.subscribe, store.get);
}

export function dueLessons({ lessons }: State, now: number): Array<SavedLesson> {
  return lessons.filter(({ recall }) => recall.due !== null && recall.due <= now);
}
