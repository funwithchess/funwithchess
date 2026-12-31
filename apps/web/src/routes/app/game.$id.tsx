import { createFileRoute } from "@tanstack/react-router";
import { GamePage } from "../../pages/game.tsx";

export const Route = createFileRoute("/app/game/$id")({ component: GamePage });
