import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { LegalPage, legalHead } from "../legal/page.tsx";
import { privacy } from "../legal/text/pt.ts";

function Page(): ReactElement {
  return <LegalPage language="pt-BR" page="privacy" text={privacy} />;
}

export const Route = createFileRoute("/privacidade")({
  component: Page,
  head: () => legalHead("privacy", "pt-BR", privacy),
});
