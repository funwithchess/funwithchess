import { createTransport } from "nodemailer";
import { z } from "zod";
import type { MailProvider } from "./provider.ts";
import { MailError } from "./provider.ts";

const TIMEOUT = 5000;
const problemSchema = z.object({
  code: z.string().optional(),
  responseCode: z.number().optional(),
});
const NETWORK = new Set(["ECONNECTION", "EDNS", "ESOCKET", "ETIMEDOUT"]);

/** Works with any mail service, because they all speak SMTP. */
export function createSmtp(url: string): MailProvider {
  const transport = createTransport({
    connectionTimeout: TIMEOUT,
    greetingTimeout: TIMEOUT,
    socketTimeout: TIMEOUT,
    url,
  });
  return {
    async send({ from, html, subject, text, to }) {
      await transport.sendMail({ from, html, subject, text, to }).catch((error: unknown) => {
        const { code = "unknown", responseCode = 0 } = problemSchema.safeParse(error).data ?? {};
        // In SMTP, 4xx means "later" and 5xx means "no".
        const isLater = responseCode >= 400 && responseCode < 500;
        throw new MailError(
          `The SMTP server refused the mail: ${code} ${responseCode}`,
          isLater || NETWORK.has(code),
        );
      });
    },
  };
}
