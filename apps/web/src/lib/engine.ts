import type { Engine } from "@chess/coach";
import { createPool } from "@chess/coach";
import { createWorkerEngine } from "@chess/coach/worker";
import scriptUrl from "stockfish/bin/stockfish-19-lite-single.js?url";
import wasmUrl from "stockfish/bin/stockfish-19-lite-single.wasm?url";

/** One download for every worker, made here because a worker cannot report that its own failed. */
async function download(): Promise<string> {
  const response = await fetch(wasmUrl);
  if (!response.ok) {
    throw new Error(`The engine download answered ${response.status}`);
  }
  return URL.createObjectURL(
    new Blob([await response.arrayBuffer()], { type: "application/wasm" }),
  );
}

/** Stockfish in this browser, using `size` cores. Close it when done. */
export async function loadEngine(size: number): Promise<Engine> {
  const wasm = await download();
  const engine = createPool(size, () =>
    createWorkerEngine(`${scriptUrl}#${encodeURIComponent(wasm)}`),
  );
  return {
    ...engine,
    close: () => {
      engine.close();
      URL.revokeObjectURL(wasm);
    },
  };
}
