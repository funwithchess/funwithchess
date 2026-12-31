import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { LegalPage, legalHead } from "../../legal/page.tsx";
import { privacy } from "../../legal/text/es.ts";

function Page(): ReactElement {
  return <LegalPage language="es" page="privacy" text={privacy} />;
}

export const Route = createFileRoute("/es/privacidad")({
  component: Page,
  head: () => legalHead("privacy", "es", privacy),
});
