import { createFileRoute } from "@tanstack/react-router";
import { SignIn } from "../../pages/sign-in.tsx";

interface Search {
  /** Set by the server when Google or GitHub sent the person back without signing in. */
  error?: string;
  /** Set when the person has just finished a lesson. */
  lesson?: string;
}

export const Route = createFileRoute("/app/sign-in")({
  component: SignIn,
  validateSearch: ({ error, lesson }: Search): Search => ({
    ...(error !== undefined && { error: String(error) }),
    ...(lesson !== undefined && { lesson: String(lesson) }),
  }),
});
