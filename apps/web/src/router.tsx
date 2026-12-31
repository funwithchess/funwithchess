import { createRouter, parseSearchWith, stringifySearchWith } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen.ts";

export function getRouter() {
  return createRouter({
    defaultPreload: "intent",
    // Addresses hold plain text: the player "1e5" must not be read as JSON.
    parseSearch: parseSearchWith(String),
    routeTree,
    scrollRestoration: true,
    stringifySearch: stringifySearchWith(String),
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
