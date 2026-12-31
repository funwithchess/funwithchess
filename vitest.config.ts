import { defineConfig } from "vitest/config";

const project = (name: string, root: string) => ({ test: { name, root, testTimeout: 30_000 } });

export default defineConfig({
  test: {
    projects: [
      project("coach", "packages/coach"),
      project("api", "apps/api"),
      project("mcp", "apps/mcp"),
      project("web", "apps/web"),
    ],
  },
});
