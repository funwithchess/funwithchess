import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { LegalPage, legalHead } from "../../legal/page.tsx";
import { privacy } from "../../legal/text/en.ts";

function Page(): ReactElement {
  return <LegalPage language="en" page="privacy" text={privacy} />;
}

export const Route = createFileRoute("/en/privacy")({
  component: Page,
  head: () => legalHead("privacy", "en", privacy),
});
