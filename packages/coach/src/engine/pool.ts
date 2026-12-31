import type { Engine } from "./engine.ts";

/** Spreads searches over several engines. Each engine uses one core. */
export function createPool(size: number, create: () => Engine): Engine {
  const engines = Array.from({ length: Math.max(1, size) }, create);
  const idle = [...engines];
  const waiting: Array<(engine: Engine) => void> = [];

  const take = (): Promise<Engine> => {
    const engine = idle.pop();
    if (engine) {
      return Promise.resolve(engine);
    }
    const { promise, resolve } = Promise.withResolvers<Engine>();
    waiting.push(resolve);
    return promise;
  };

  const release = (engine: Engine): void => {
    const next = waiting.shift();
    if (next) {
      next(engine);
    } else {
      idle.push(engine);
    }
  };

  return {
    async analyse(fen, limits) {
      const engine = await take();
      try {
        return await engine.analyse(fen, limits);
      } finally {
        release(engine);
      }
    },
    close() {
      for (const engine of engines) {
        engine.close();
      }
    },
  };
}
