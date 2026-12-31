import { AwsClient } from "aws4fetch";
import type { Env } from "./env.ts";

export interface Storage {
  prepare(): Promise<void>;
  putJson(key: string, value: unknown): Promise<void>;
}

function expectOk(response: Response, action: string): void {
  if (!response.ok) {
    throw new Error(`Storage could not ${action}: ${response.status}`);
  }
}

/** Any S3-compatible server works. The local one is RustFS. */
export function createStorage(env: Env): Storage {
  const client = new AwsClient({
    accessKeyId: env.S3_ACCESS_KEY,
    region: "auto",
    secretAccessKey: env.S3_SECRET_KEY,
    service: "s3",
  });
  const bucket = `${env.S3_ENDPOINT.replace(/\/$/, "")}/${env.S3_BUCKET}`;

  return {
    async prepare() {
      const { ok } = await client.fetch(bucket, { method: "HEAD" });
      if (!ok) {
        expectOk(await client.fetch(bucket, { method: "PUT" }), "create the bucket");
      }
    },
    async putJson(key, value) {
      const response = await client.fetch(`${bucket}/${key}`, {
        body: JSON.stringify(value),
        headers: { "content-type": "application/json" },
        method: "PUT",
      });
      expectOk(response, `save ${key}`);
    },
  };
}
