import type { Moment, PlayedGame } from "@chess/coach";
import { readPgn, reviewGame } from "@chess/coach";
import { noteAccuracy } from "./accuracy.ts";
import type { Api } from "./api.ts";
import { api } from "./api.ts";
import { loadEngine } from "./engine.ts";

const MAX_WORKERS = 4;
/** Below this the review would freeze an old phone, so the server does it. */
const FEWEST_CORES = 4;
const ASK_EVERY = 1500;
const GIVE_UP_AFTER = 120_000;

async function reviewHere({ color, id, pgn }: PlayedGame): Promise<Array<Moment>> {
  const size = Math.min(MAX_WORKERS, Math.floor(navigator.hardwareConcurrency / 2));
  const engine = await loadEngine(size);
  try {
    const { accuracy, moments } = await reviewGame(engine, readPgn(pgn), { color });
    if (accuracy) {
      noteAccuracy(id, accuracy);
    }
    return moments;
  } finally {
    engine.close();
  }
}

async function reviewOnServer(server: Api, { color, pgn }: PlayedGame): Promise<Array<Moment>> {
  const { id } = await server.review.request.mutate({ color, pgn });
  const deadline = Date.now() + GIVE_UP_AFTER;
  const ask = async (): Promise<Array<Moment>> => {
    const review = await server.review.get.query({ id });
    if (review.status === "ready") {
      return review.moments;
    }
    if (review.status === "failed" || Date.now() > deadline) {
      throw new Error(`The server review is ${review.status}`);
    }
    await new Promise((resolve) => {
      setTimeout(resolve, ASK_EVERY);
    });
    return ask();
  };
  return ask();
}

/** Uses this device when it can, and the server when it is slow or its engine fails. */
export async function review(game: PlayedGame): Promise<Array<Moment>> {
  if (!api) {
    return reviewHere(game);
  }
  if (navigator.hardwareConcurrency < FEWEST_CORES) {
    return reviewOnServer(api, game);
  }
  try {
    return await reviewHere(game);
  } catch (error) {
    console.error("The review failed here, asking the server", error);
    return reviewOnServer(api, game);
  }
}
