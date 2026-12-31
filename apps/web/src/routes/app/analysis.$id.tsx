import { createFileRoute } from "@tanstack/react-router";
import { AnalysisPage } from "../../pages/analysis.tsx";

interface Search {
  /** Whose game it is, when it is not the person's own. */
  player?: string;
}

export const Route = createFileRoute("/app/analysis/$id")({
  component: AnalysisPage,
  validateSearch: ({ player }: Search): Search =>
    player === undefined ? {} : { player: String(player) },
});
