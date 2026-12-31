import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { LegalPage, legalHead } from "../../legal/page.tsx";
import { terms } from "../../legal/text/en.ts";

function Page(): ReactElement {
  return <LegalPage language="en" page="terms" text={terms} />;
}

export const Route = createFileRoute("/en/terms")({
  component: Page,
  head: () => legalHead("terms", "en", terms),
});
