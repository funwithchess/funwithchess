import { createFileRoute } from "@tanstack/react-router";
import { RecallPage } from "../../pages/history.tsx";

export const Route = createFileRoute("/app/lesson/$id")({ component: RecallPage });
