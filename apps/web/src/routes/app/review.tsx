import { createFileRoute } from "@tanstack/react-router";
import { History } from "../../pages/history.tsx";

export const Route = createFileRoute("/app/review")({ component: History });
