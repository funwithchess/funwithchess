import type { AppRouter } from "@chess/api/router";
import type { TRPCClient } from "@trpc/client";
import { createTRPCClient, httpBatchLink } from "@trpc/client";
import { currentLanguage } from "../i18n/language.ts";

export type Api = TRPCClient<AppRouter>;

/** `null` when the site was built without a server. Everything else still works. */
export const serverUrl = import.meta.env.VITE_API_URL ?? null;

export const api: Api | null = serverUrl
  ? createTRPCClient<AppRouter>({
      links: [
        httpBatchLink({
          // The session is a cookie of the API's address, so it must be asked for.
          fetch: (url, options) => fetch(url, { ...options, credentials: "include" }),
          // The names we invent and the emails we send follow it.
          headers: () => ({ "accept-language": currentLanguage() }),
          url: serverUrl,
        }),
      ],
    })
  : null;
