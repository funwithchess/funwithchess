import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { createInterface } from "node:readline";
import type { Engine } from "./engine.ts";
import { createUciEngine } from "./uci.ts";

const ENGINE = "stockfish/bin/stockfish-19-lite-single.js";

/** Runs the same Stockfish build as the browser, so both sides give the same lesson. */
export function createProcessEngine(): Engine {
  const path = createRequire(import.meta.url).resolve(ENGINE);
  const child = spawn(process.execPath, [path], { stdio: ["pipe", "pipe", "ignore"] });
  const output = createInterface({ input: child.stdout });
  return createUciEngine({
    close: () => {
      child.kill();
    },
    onFailure: (listener) => {
      child.on("error", listener);
      child.stdin.on("error", listener);
      child.on("exit", (code) => {
        listener(new Error(`Stockfish stopped (code ${code ?? "none"})`));
      });
    },
    onLine: (listener) => {
      output.on("line", listener);
    },
    send: (command) => {
      child.stdin.write(`${command}\n`);
    },
  });
}
