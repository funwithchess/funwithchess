import type { Engine } from "./engine.ts";
import { createUciEngine } from "./uci.ts";

/** Runs Stockfish in a Web Worker. `url` points at the lite, single-threaded build. */
export function createWorkerEngine(url: string): Engine {
  const worker = new Worker(url);
  return createUciEngine({
    close: () => {
      worker.terminate();
    },
    onFailure: (listener) => {
      worker.addEventListener("error", (event) => {
        listener(new Error(event.message || "Stockfish did not load"));
      });
    },
    onLine: (listener) => {
      worker.addEventListener("message", ({ data }: MessageEvent<unknown>) => {
        if (typeof data === "string") {
          listener(data);
        }
      });
    },
    send: (command) => {
      worker.postMessage(command);
    },
  });
}
