import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { SITE } from "./src/i18n/site.ts";

const envDir = "../..";

const SITE_PAGES = Object.values(SITE).flatMap(({ home, privacy, terms }) => [
  home,
  privacy,
  terms,
]);

/** Empty pages the site can send without waking the Worker. */
const APP_PAGES = [
  "/app",
  "/app/analysis",
  "/app/sign-in",
  "/app/review",
  "/app/play",
  "/app/coaches",
  "/app/profile",
  "/app/ranking",
];

export default defineConfig(({ mode }) => {
  const { VITE_SITE_URL: siteUrl } = loadEnv(mode, envDir);
  return {
    build: {
      // Flags stay as files. Inside the code, everyone would download all of them.
      assetsInlineLimit: (file) => (file.includes("flag-icons") ? false : undefined),
    },
    envDir,
    plugins: [
      cloudflare({ viteEnvironment: { name: "ssr" } }),
      tanstackStart({
        pages: [
          ...SITE_PAGES.map((path) => ({ path })),
          ...APP_PAGES.map((path) => ({ path, sitemap: { exclude: true } })),
        ],
        prerender: {
          autoStaticPathsDiscovery: false,
          // `/app` is the file `app.html`, so opening it needs no redirect.
          autoSubfolderIndex: false,
          crawlLinks: false,
          enabled: true,
          failOnError: true,
        },
        sitemap: siteUrl ? { host: siteUrl } : undefined,
      }),
      react(),
      tailwindcss(),
    ],
    server: { port: 5190, strictPort: true },
  };
});
