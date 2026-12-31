import { useSyncExternalStore } from "react";
import type { z } from "zod";

export interface Kept<T> {
  get: () => T;
  set: (value: T) => void;
  use: () => T;
}

/** A small value that stays in this browser. An unreadable one starts again. */
export function keep<T>(key: string, schema: z.ZodType<T>, empty: T): Kept<T> {
  const read = (): T => {
    try {
      return schema.parse(JSON.parse(localStorage.getItem(key) ?? "null"));
    } catch {
      return empty;
    }
  };
  let value = read();
  const listeners = new Set<() => void>();
  const subscribe = (listener: () => void): (() => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const get = (): T => value;
  return {
    get,
    set: (next) => {
      localStorage.setItem(key, JSON.stringify(next));
      value = next;
      for (const listener of listeners) {
        listener();
      }
    },
    use: () => useSyncExternalStore(subscribe, get),
  };
}
