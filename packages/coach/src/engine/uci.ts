import type { Engine, Limits, Line, Score } from "./engine.ts";

export interface Transport {
  send(command: string): void;
  onLine(listener: (line: string) => void): void;
  onFailure(listener: (error: Error) => void): void;
  close(): void;
}

const INFO = /\bmultipv (\d+) score (cp|mate) (-?\d+)(?: (?:lower|upper)bound)?\b.*? pv (.+)$/;

export function parseInfo(line: string): (Line & { rank: number }) | null {
  const match = INFO.exec(line);
  if (!match || /(?:lower|upper)bound/.test(line)) {
    return null;
  }
  const [, rank, kind, value, moves] = match;
  const score: Score = { kind: kind === "mate" ? "mate" : "cp", value: Number(value) };
  return { moves: moves?.trim().split(/\s+/) ?? [], rank: Number(rank), score };
}

interface Job {
  best: Map<number, Line>;
  reject: (error: Error) => void;
  resolve: (lines: Array<Line>) => void;
}

/** Speaks UCI over any transport, one search at a time. */
export function createUciEngine(transport: Transport): Engine {
  let job: Job | null = null;
  let failure: Error | null = null;
  let tail: Promise<unknown> = Promise.resolve();

  const fail = (error: Error): void => {
    failure = error;
    job?.reject(error);
    job = null;
  };

  transport.onFailure(fail);
  transport.onLine((line) => {
    if (!job) {
      return;
    }
    if (line.startsWith("bestmove")) {
      const lines = [...job.best].sort(([a], [b]) => a - b).map(([, found]) => found);
      // A search that stops halfway can leave the same move in an old line and in a new one.
      job.resolve(
        lines.filter(({ moves }, i) => lines.findIndex((one) => one.moves[0] === moves[0]) === i),
      );
      job = null;
      return;
    }
    const info = parseInfo(line);
    if (info) {
      job.best.set(info.rank, { moves: info.moves, score: info.score });
    }
  });
  transport.send("uci");
  transport.send("setoption name Hash value 16");

  const search = (fen: string, { lines, nodes }: Limits): Promise<Array<Line>> => {
    if (failure) {
      return Promise.reject(failure);
    }
    const { promise, reject, resolve } = Promise.withResolvers<Array<Line>>();
    job = { best: new Map(), reject, resolve };
    // Clearing the hash makes each answer independent of the order positions arrive in.
    transport.send("ucinewgame");
    transport.send(`setoption name MultiPV value ${lines}`);
    transport.send(`position fen ${fen}`);
    transport.send(`go nodes ${nodes}`);
    return promise;
  };

  return {
    analyse(fen, limits) {
      const next = tail.then(() => search(fen, limits));
      tail = next.catch(() => null);
      return next;
    },
    close() {
      fail(new Error("Engine closed"));
      transport.close();
    },
  };
}
