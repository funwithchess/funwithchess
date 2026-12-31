import { z } from "zod";

const envSchema = z.object({
  /** Where people reach this API. Sign-in answers come back here. */
  API_URL: z.url(),
  AUTH_SECRET: z.string().min(32),
  CLIENT_IP_HEADER: z.string().optional(),
  DATABASE_URL: z.url(),
  FEEDBACK_TO: z.string().optional(),
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  MAIL_FROM: z.string().min(3),
  /** Which service delivers. Each one needs only its own variable below. */
  MAIL_PROVIDER: z.enum(["resend", "smtp"]).default("smtp"),
  PORT: z.coerce.number().default(8790),
  REDIS_URL: z.url(),
  RESEND_API_KEY: z.string().optional(),
  S3_ACCESS_KEY: z.string().min(1),
  S3_BUCKET: z.string().min(3),
  S3_ENDPOINT: z.url(),
  S3_SECRET_KEY: z.string().min(1),
  SMTP_URL: z.string().optional(),
  WEB_ORIGIN: z.url(),
});

export type Env = z.infer<typeof envSchema>;

export function readEnv(source: Record<string, string | undefined> = process.env): Env {
  return envSchema.parse(source);
}
