import { createFileRoute, redirect } from "@tanstack/react-router";
import { Home } from "../../pages/home.tsx";

interface Search {
  /** Of the landing page the person came from. */
  language?: string;
  username?: string;
}

export const Route = createFileRoute("/app/")({
  /** The landing form sends the player in the address. We keep it and clean the address. */
  beforeLoad: async ({ search: { language, username } }) => {
    if (language === undefined && username === undefined) {
      return;
    }
    if (language !== undefined) {
      const { suggestLanguage } = await import("../../i18n/language.ts");
      await suggestLanguage(language);
    }
    if (username !== undefined) {
      const { rememberPlayer } = await import("../../lib/store.ts");
      rememberPlayer(username);
    }
    redirect({ replace: true, search: {}, throw: true, to: "/app" });
  },
  component: Home,
  // The router still turns "12345" into a number, so the name is made text again.
  validateSearch: ({ language, username }: Search): Search => ({
    ...(language !== undefined && { language: String(language) }),
    ...(username !== undefined && { username: String(username) }),
  }),
});
