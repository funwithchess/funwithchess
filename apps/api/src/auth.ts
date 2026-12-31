import { AsyncLocalStorage } from "node:async_hooks";
import type { Language } from "@chess/coach";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { emailOTP } from "better-auth/plugins";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import type { Env } from "./env.ts";
import { codeMail } from "./mail/code-mail.ts";
import type { SendMail } from "./mail/mailer.ts";
import { languageOf } from "./language.ts";
import { account, session, user, verification } from "./schema.ts";

const CODE_LASTS = 600;
const TRIES_PER_CODE = 5;

export interface Ways {
  github: boolean;
  google: boolean;
}

export interface SignedIn {
  email: string;
  id: string;
}

export interface Auth {
  handle: (request: Request) => Promise<Response>;
  signedIn: (headers: Headers) => Promise<SignedIn | null>;
  ways: Ways;
}

// We never show a real name or photo, so we do not keep them.
const withoutIdentity = () => ({ image: "", name: "" });

export function createAuth(db: PostgresJsDatabase, env: Env, sendMail: SendMail): Auth {
  const { GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = env;
  const github = GITHUB_CLIENT_ID &&
    GITHUB_CLIENT_SECRET && {
      clientId: GITHUB_CLIENT_ID,
      clientSecret: GITHUB_CLIENT_SECRET,
      mapProfileToUser: withoutIdentity,
    };
  const google = GOOGLE_CLIENT_ID &&
    GOOGLE_CLIENT_SECRET && {
      clientId: GOOGLE_CLIENT_ID,
      clientSecret: GOOGLE_CLIENT_SECRET,
      mapProfileToUser: withoutIdentity,
    };
  const outcome = new AsyncLocalStorage<{ hasFailed: boolean; language: Language }>();
  const auth = betterAuth({
    account: { encryptOAuthTokens: true },
    baseURL: env.API_URL,
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: { account, session, user, verification },
    }),
    databaseHooks: {
      session: {
        create: {
          before: (created) =>
            Promise.resolve({ data: { ...created, ipAddress: null, userAgent: null } }),
        },
      },
    },
    plugins: [
      emailOTP({
        allowedAttempts: TRIES_PER_CODE,
        expiresIn: CODE_LASTS,
        sendVerificationOTP: async ({ email, otp }) => {
          const sending = outcome.getStore();
          try {
            await sendMail(codeMail(email, otp, sending?.language ?? "en"));
          } catch (error) {
            console.error("Code mail failed:", error);
            if (sending) {
              sending.hasFailed = true;
            }
          }
        },
        storeOTP: "hashed",
      }),
    ],
    // `limits.ts` does this with the client key we already have.
    rateLimit: { enabled: false },
    secret: env.AUTH_SECRET,
    socialProviders: {
      ...(github && { github }),
      ...(google && { google }),
    },
    telemetry: { enabled: false },
    trustedOrigins: [env.WEB_ORIGIN],
  });
  return {
    handle: async (request) => {
      // Better Auth answers "sent" even when it was not. The person would wait for nothing.
      const sending = { hasFailed: false, language: languageOf(request) };
      const response = await outcome.run(sending, () => auth.handler(request));
      return sending.hasFailed ? Response.json({ code: "MAIL_FAILED" }, { status: 503 }) : response;
    },
    signedIn: async (headers) => {
      const found = await auth.api.getSession({ headers });
      if (!found) {
        return null;
      }
      const { email, id } = found.user;
      return { email, id };
    },
    ways: { github: Boolean(github), google: Boolean(google) },
  };
}
