import type { QueryClient } from "@tanstack/react-query";
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { currentLanguage } from "../i18n/language.ts";
import { measured } from "./accuracy.ts";
import { pasted } from "./analysis.ts";
import { api, serverUrl } from "./api.ts";
import { countries } from "./countries.ts";
import { table } from "./play.ts";
import { store } from "./store.ts";
import { visits } from "./visits.ts";
import { pastMonths } from "./year.ts";

const SEND_AFTER = 1500;

export type Provider = "github" | "google";

export class SignInError extends Error {
  override name = "SignInError";
  readonly code: string;
  constructor(code: string) {
    super(`Sign-in answered ${code}`);
    this.code = code;
  }
}

const problemSchema = z.object({ code: z.string() });

async function post<T>(
  path: string,
  body: Record<string, string>,
  schema: z.ZodType<T>,
): Promise<T> {
  if (!serverUrl) {
    throw new SignInError("NO_SERVER");
  }
  const response = await fetch(new URL(`/api/auth/${path}`, serverUrl), {
    body: JSON.stringify(body),
    credentials: "include",
    headers: { "accept-language": currentLanguage(), "content-type": "application/json" },
    method: "POST",
  });
  const answer: unknown = await response.json();
  if (!response.ok) {
    const problem = problemSchema.safeParse(answer);
    throw new SignInError(problem.success ? problem.data.code : String(response.status));
  }
  return schema.parse(answer);
}

export const sendCode = (email: string): Promise<object> =>
  post("email-otp/send-verification-otp", { email, type: "sign-in" }, z.object({}));

export const enterCode = (email: string, otp: string): Promise<object> =>
  post("sign-in/email-otp", { email, otp }, z.object({}));

/** Leaves the page: the person signs in on the provider's own site and comes back. */
export async function goToProvider(provider: Provider): Promise<void> {
  const { origin } = globalThis.location;
  const { url } = await post(
    "sign-in/social",
    { callbackURL: `${origin}/app`, errorCallbackURL: `${origin}/app/sign-in`, provider },
    z.object({ url: z.url() }),
  );
  globalThis.location.assign(url);
}

/** `null` when nobody is signed in, or when there is no server. */
export const accountQuery = queryOptions({
  queryFn: () => api?.account.me.query() ?? null,
  queryKey: ["account"],
  retry: 1,
  staleTime: 60_000,
});

export const waysQuery = queryOptions({
  queryFn: () => api?.account.ways.query() ?? { github: false, google: false },
  queryKey: ["ways"],
  staleTime: Number.POSITIVE_INFINITY,
});

/** Leaves nothing of one person for the next one who uses this browser. */
function clearBrowser(): void {
  store.clear();
  measured.set({});
  pasted.set(null);
  pastMonths.set(null);
  countries.set({});
  table.set(null);
}

async function exchange(): Promise<void> {
  if (api) {
    store.merge(await api.progress.sync.mutate(store.get()));
  }
}

/** Keeps this browser and the account the same until the returned function is called. */
export function startSync(accountId: string): () => void {
  const { owner } = visits.get();
  if (owner && owner !== accountId) {
    // Someone else used this browser. Their lessons are safe in their own account.
    clearBrowser();
  }
  visits.note({ owner: accountId });

  let known = "";
  let timer: ReturnType<typeof setTimeout> | undefined;
  const run = async (): Promise<void> => {
    try {
      await exchange();
      known = JSON.stringify(store.get());
    } catch (error) {
      // Nothing is lost: the lessons stay here and go with the next change or visit.
      console.error("The lessons were not copied to the account", error);
    }
  };
  const later = (): void => {
    if (JSON.stringify(store.get()) !== known) {
      clearTimeout(timer);
      timer = setTimeout(() => void run(), SEND_AFTER);
    }
  };
  const now = (): void => void run();
  void run();
  const unsubscribe = store.subscribe(later);
  globalThis.addEventListener("online", now);
  return () => {
    clearTimeout(timer);
    unsubscribe();
    globalThis.removeEventListener("online", now);
  };
}

function leave(client: QueryClient): void {
  visits.note({ owner: null });
  clearBrowser();
  client.setQueryData(accountQuery.queryKey, null);
}

/** Copies the lessons first. If that fails nothing is erased and the person stays signed in. */
export async function signOut(client: QueryClient): Promise<void> {
  await exchange();
  await post("sign-out", {}, z.object({}));
  leave(client);
}

export async function deleteAccount(client: QueryClient): Promise<void> {
  await api?.account.delete.mutate();
  leave(client);
}
