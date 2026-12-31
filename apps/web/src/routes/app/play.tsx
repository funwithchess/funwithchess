import { createFileRoute } from "@tanstack/react-router";
import { Play } from "../../pages/play.tsx";

export const Route = createFileRoute("/app/play")({
  component: Play,
  validateSearch: ({ coach }: { coach?: string }): { coach?: string } =>
    coach === undefined ? {} : { coach: String(coach) },
});
