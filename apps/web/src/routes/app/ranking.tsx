import { createFileRoute } from "@tanstack/react-router";
import { Ranking } from "../../pages/ranking.tsx";

export const Route = createFileRoute("/app/ranking")({ component: Ranking });
