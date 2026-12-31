import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { landingHead } from "../landing/head.ts";
import { Landing } from "../landing/landing.tsx";
import { text } from "../landing/text/pt.ts";

function Page(): ReactElement {
  return <Landing language="pt-BR" text={text} />;
}

export const Route = createFileRoute("/")({
  component: Page,
  head: () => landingHead(text, "pt-BR"),
});
