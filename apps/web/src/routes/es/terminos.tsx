import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { LegalPage, legalHead } from "../../legal/page.tsx";
import { terms } from "../../legal/text/es.ts";

function Page(): ReactElement {
  return <LegalPage language="es" page="terms" text={terms} />;
}

export const Route = createFileRoute("/es/terminos")({
  component: Page,
  head: () => legalHead("terms", "es", terms),
});
