import { randomUUID } from "node:crypto";
import type { Env } from "../env.ts";
import type { Mail, MailProvider } from "./provider.ts";
import { MailError } from "./provider.ts";
import { createResend } from "./resend.ts";
import { createSmtp } from "./smtp.ts";

const PAUSE = 500;

export type SendMail = (mail: Mail) => Promise<void>;

function required(value: string | undefined, name: string): string {
  if (!value) {
    throw new Error(`${name} is missing. MAIL_PROVIDER needs it.`);
  }
  return value;
}

/** To add a service: one file that makes a `MailProvider`, and one line here. */
const PROVIDERS: Record<Env["MAIL_PROVIDER"], (env: Env) => MailProvider> = {
  resend: (env) => createResend(required(env.RESEND_API_KEY, "RESEND_API_KEY")),
  smtp: (env) => createSmtp(required(env.SMTP_URL, "SMTP_URL")),
};

/** Tries once more when the problem looks temporary: a person is waiting for the code. */
export function mailWith(provider: MailProvider, from: string, pause = PAUSE): SendMail {
  return async (mail) => {
    const envelope = { ...mail, from, id: randomUUID() };
    try {
      await provider.send(envelope);
    } catch (error) {
      if (!(error instanceof MailError && error.isTemporary)) {
        throw error;
      }
      await new Promise((resolve) => {
        setTimeout(resolve, pause);
      });
      await provider.send(envelope);
    }
  };
}

export const createMailer = (env: Env): SendMail =>
  mailWith(PROVIDERS[env.MAIL_PROVIDER](env), env.MAIL_FROM);
