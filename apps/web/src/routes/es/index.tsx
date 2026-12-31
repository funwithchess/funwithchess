import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { landingHead } from "../../landing/head.ts";
import { Landing } from "../../landing/landing.tsx";
import { text } from "../../landing/text/es.ts";

function Page(): ReactElement {
  return <Landing language="es" text={text} />;
}

export const Route = createFileRoute("/es/")({
  component: Page,
  head: () => landingHead(text, "es"),
});
