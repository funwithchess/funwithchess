import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeEach, expect, it, vi } from "vitest";
import { readEnv } from "../src/env.ts";
import { createMailer, mailWith } from "../src/mail/mailer.ts";
import { MailError } from "../src/mail/provider.ts";
import { createResend } from "../src/mail/resend.ts";
import { createSmtp } from "../src/mail/smtp.ts";

const mail = { subject: "123 456", text: "123 456", to: "ana@example.com" };
const from = "Chess <entrar@example.com>";

interface Seen {
  body: string;
  key: unknown;
  token: unknown;
}
const seen: Array<Seen> = [];
let answers: Array<{ name: string; status: number }> = [];
const service = createServer((request, response) => {
  let body = "";
  request.on("data", (part: Buffer) => {
    body += part.toString();
  });
  request.on("end", () => {
    const { authorization: token, "idempotency-key": key } = request.headers;
    seen.push({ body, key, token });
    const { name, status } = answers.shift() ?? { name: "", status: 200 };
    response.writeHead(status, { "content-type": "application/json" });
    response.end(JSON.stringify({ id: "1", name }));
  });
});
await new Promise<void>((resolve) => {
  service.listen(0, "127.0.0.1", resolve);
});
const { port } = service.address() as AddressInfo;
const send = mailWith(createResend("secret", `http://127.0.0.1:${port}/`), from, 1);

beforeEach(() => {
  seen.length = 0;
  answers = [];
});
afterAll(() => {
  service.close();
});

it("gives Resend the mail", async () => {
  await send(mail);
  expect(seen).toHaveLength(1);
  expect(seen[0]?.token).toBe("Bearer secret");
  expect(JSON.parse(seen[0]?.body ?? "")).toEqual({ ...mail, from });
});

it("tries again with the same key, so nobody gets two mails", async () => {
  answers = [{ name: "rate_limit_exceeded", status: 429 }];
  await send(mail);
  expect(seen).toHaveLength(2);
  expect(seen[0]?.key).toBeTruthy();
  expect(seen[1]?.key).toBe(seen[0]?.key);
});

it("does not insist when the day is used up", async () => {
  answers = [{ name: "daily_quota_exceeded", status: 429 }];
  await expect(send(mail)).rejects.toThrow("429 daily_quota_exceeded");
  expect(seen).toHaveLength(1);
});

it("treats every provider the same", async () => {
  const provider = { send: vi.fn(() => Promise.reject(new MailError("later", true))) };
  await expect(mailWith(provider, from, 1)(mail)).rejects.toThrow("later");
  expect(provider.send).toHaveBeenCalledTimes(2);
  // Nothing listens on this port.
  await expect(
    createSmtp("smtp://127.0.0.1:1").send({ ...mail, from, id: "1" }),
  ).rejects.toMatchObject({ isTemporary: true, name: "MailError" });
});

it("refuses to start without the key of the chosen provider", () => {
  process.loadEnvFile(`${import.meta.dirname}/../../../.env.example`);
  const env = readEnv();
  expect(() => createMailer({ ...env, MAIL_PROVIDER: "resend", RESEND_API_KEY: "" })).toThrow(
    "RESEND_API_KEY is missing",
  );
});
