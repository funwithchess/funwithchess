import { z } from "zod";
import type { MailProvider } from "./provider.ts";
import { MailError } from "./provider.ts";

const RESEND = "https://api.resend.com/emails";
const TIMEOUT = 5000;
const problemSchema = z.object({ name: z.string() });

/** A used up day or month also answers 429, and waiting a moment does not help. */
const isTemporary = (status: number, name: string): boolean =>
  status >= 500 ||
  (status === 429 && !name.includes("quota")) ||
  name === "concurrent_idempotent_requests";

async function nameOf(response: Response): Promise<string> {
  const problem = problemSchema.safeParse(await response.json().catch(() => null));
  return problem.success ? problem.data.name : "unknown";
}

export function createResend(apiKey: string, url = RESEND): MailProvider {
  return {
    async send({ from, html, id, subject, text, to }) {
      const response = await fetch(url, {
        body: JSON.stringify({ from, html, subject, text, to }),
        headers: {
          authorization: `Bearer ${apiKey}`,
          "content-type": "application/json",
          "idempotency-key": id,
          // Resend refuses requests without one.
          "user-agent": "mailer/1.0",
        },
        method: "POST",
        signal: AbortSignal.timeout(TIMEOUT),
      }).catch(() => {
        throw new MailError("Resend did not answer", true);
      });
      if (!response.ok) {
        const name = await nameOf(response);
        const message = `Resend refused the mail: ${response.status} ${name}`;
        throw new MailError(message, isTemporary(response.status, name));
      }
    },
  };
}
