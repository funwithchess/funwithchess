import { APP_NAME } from "@chess/coach/name";
import stylesUrl from "@chess/ui/styles.css?url";
import {
  createRootRoute,
  HeadContent,
  lazyRouteComponent,
  Outlet,
  Scripts,
  useLocation,
} from "@tanstack/react-router";
import type { ReactElement, ReactNode } from "react";
import { siteLanguage } from "../i18n/site.ts";

/** Runs before the first paint, so a chosen theme never flashes. The key is the one in `lib/theme.ts`. */
const EARLY_THEME = `try{const t=JSON.parse(localStorage.getItem("chess-for-fun:theme"));if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch{}`;

function Document({ children }: { children: ReactNode }): ReactElement {
  // The app has no language yet: `InLanguage` writes the one of the person.
  const language = siteLanguage(useLocation().pathname) ?? undefined;
  return (
    // The script below may add `data-theme` before React arrives.
    <html lang={language} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: EARLY_THEME }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

export const Route = createRootRoute({
  component: Outlet,
  head: () => ({
    links: [
      { href: stylesUrl, rel: "stylesheet" },
      { href: "/icon.svg", rel: "icon", type: "image/svg+xml" },
    ],
    meta: [
      // oxlint-disable-next-line unicorn/text-encoding-identifier-case -- HTML asks for this spelling.
      { charSet: "utf-8" },
      { content: "width=device-width, initial-scale=1", name: "viewport" },
      { content: "#17181c", name: "theme-color" },
      { title: APP_NAME },
    ],
  }),
  // Loaded apart, so the landing does not carry the drawings of the app.
  notFoundComponent: lazyRouteComponent(() => import("../pages/not-found.tsx"), "NotFoundPage"),
  shellComponent: Document,
});
