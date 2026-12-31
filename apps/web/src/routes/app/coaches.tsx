import { createFileRoute } from "@tanstack/react-router";
import { Masters } from "../../pages/masters.tsx";

export const Route = createFileRoute("/app/coaches")({ component: Masters });
