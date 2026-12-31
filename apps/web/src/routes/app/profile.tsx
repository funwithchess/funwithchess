import { createFileRoute } from "@tanstack/react-router";
import { Profile } from "../../pages/profile.tsx";

export const Route = createFileRoute("/app/profile")({ component: Profile });
