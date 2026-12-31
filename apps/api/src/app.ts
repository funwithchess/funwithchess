import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { cors } from "hono/cors";
import { secureHeaders } from "hono/secure-headers";
import { z } from "zod";
import type { Auth } from "./auth.ts";
import { languageOf } from "./language.ts";
import type { Context } from "./router.ts";
import { router } from "./router.ts";

const MAX_BODY = 4 * 1024 * 1024;

export interface AppOptions {
  auth: Auth;
  clientOf: (request: Request) => string;
  context: Omit<Context, "client" | "language" | "signedIn" | "ways">;
  isHealthy: () => Promise<boolean>;
  origin: string;
}

const emailBody = z.object({ email: z.email() });

/** Codes are guessed or used to flood someone's inbox, so both ends are counted. */
async function maySignIn(
  { clientOf, context: { allow } }: AppOptions,
  request: Request,
): Promise<boolean> {
  const { pathname } = new URL(request.url);
  const client = clientOf(request);
  if (pathname.endsWith("/sign-in/email-otp")) {
    return allow("code-try", client);
  }
  if (!pathname.endsWith("/send-verification-otp")) {
    return true;
  }
  const body = emailBody.safeParse(
    await request
      .clone()
      .json()
      .catch(() => null),
  );
  return (
    (await allow("code-send", client)) &&
    (!body.success || (await allow("code-email", body.data.email.toLowerCase())))
  );
}

export function createApp(options: AppOptions): Hono {
  const { auth, clientOf, context, isHealthy, origin } = options;
  const app = new Hono();
  app.use(secureHeaders());
  app.use(cors({ credentials: true, origin }));
  app.use(bodyLimit({ maxSize: MAX_BODY }));
  app.get("/health", async (c) => {
    const ok = await isHealthy();
    return c.json({ ok }, ok ? 200 : 503);
  });

  // Only the ways in and out that the app uses. The library has many more.
  app.on(
    ["GET", "POST"],
    [
      "/api/auth/callback/:provider",
      "/api/auth/email-otp/send-verification-otp",
      "/api/auth/sign-in/email-otp",
      "/api/auth/sign-in/social",
      "/api/auth/sign-out",
    ],
    async (c) =>
      (await maySignIn(options, c.req.raw))
        ? auth.handle(c.req.raw)
        : c.json({ code: "TOO_MANY_REQUESTS" }, 429),
  );

  app.all("/trpc/*", (c) =>
    fetchRequestHandler({
      createContext: () => ({
        ...context,
        client: clientOf(c.req.raw),
        language: languageOf(c.req.raw),
        signedIn: () => auth.signedIn(c.req.raw.headers),
        ways: auth.ways,
      }),
      endpoint: "/trpc",
      onError: ({ error, path }) => {
        if (error.code === "INTERNAL_SERVER_ERROR") {
          console.error(`${path ?? "unknown"} failed:`, error.cause ?? error);
        }
      },
      req: c.req.raw,
      router,
    }),
  );
  return app;
}
