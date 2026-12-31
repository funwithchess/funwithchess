import cloudflare from "@cloudflare/oxlint-config";
import { defineConfig } from "oxlint";

/** Cloudflare's shared preset, plus the rules that keep functions small and comments useful. */
export default defineConfig({
  env: cloudflare.env,
  extends: [cloudflare],
  ignorePatterns: [
    ...(cloudflare.ignorePatterns ?? []),
    "**/dist",
    "**/routeTree.gen.ts",
    "to-delete",
  ],
  overrides: [
    { files: ["**/*-recipes.ts"], rules: { "max-lines": "off" } },
    { files: ["tools/**", "apps/api/src/**"], rules: { "no-console": "off" } },
    {
      files: ["**/test/**"],
      rules: {
        complexity: "off",
        "max-nested-callbacks": "off",
        "typescript/no-non-null-assertion": "off",
        "typescript/no-unsafe-type-assertion": "off",
      },
    },
  ],
  rules: {
    complexity: ["error", 15],
    "max-depth": ["error", 4],
    "max-lines": ["error", { max: 500, skipBlankLines: true, skipComments: true }],
    "max-nested-callbacks": ["error", 3],
    "max-params": ["error", 5],
    // Open work goes in an issue; `@nocommit` marks a line that must not be committed.
    "no-warning-comments": ["error", { terms: ["todo", "fixme", "xxx", "hack", "@nocommit"] }],
  },
});
