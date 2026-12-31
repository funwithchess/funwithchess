import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { LegalPage, legalHead } from "../legal/page.tsx";
import { terms } from "../legal/text/pt.ts";

function Page(): ReactElement {
  return <LegalPage language="pt-BR" page="terms" text={terms} />;
}

export const Route = createFileRoute("/termos")({
  component: Page,
  head: () => legalHead("terms", "pt-BR", terms),
});
