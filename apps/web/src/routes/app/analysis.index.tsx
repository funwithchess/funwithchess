import { createFileRoute } from "@tanstack/react-router";
import { AnalysePage } from "../../pages/analyse.tsx";

interface Search {
  /** Whose games to show, when they are not the person's own. */
  player?: string;
}

export const Route = createFileRoute("/app/analysis/")({
  component: AnalysePage,
  validateSearch: ({ player }: Search): Search =>
    player === undefined ? {} : { player: String(player) },
});
