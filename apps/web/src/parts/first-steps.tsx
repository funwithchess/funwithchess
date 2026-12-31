import { Button } from "@chess/ui/components/button";
import { Icon } from "@chess/ui/components/drawing";
import { useQuery } from "@tanstack/react-query";
import type { PlayedGame } from "@chess/coach";
import type { LinkProps } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { t } from "../i18n/language.ts";
import { accountQuery } from "../lib/account.ts";
import { api } from "../lib/api.ts";
import { useStore } from "../lib/store.ts";
import { shortId } from "../pages/games.ts";
import { visits } from "../lib/visits.ts";

/** Three things to try, on the side of the page. Skipping them is for good. */
export function FirstSteps({ game }: { game: PlayedGame | undefined }): ReactElement | null {
  const { reviewed } = useStore();
  const { isStepsClosed, sawMasters } = visits.use();
  const { data: account } = useQuery(accountQuery);
  const text = t().steps;
  const review: Pick<LinkProps, "params" | "to"> = game
    ? { params: { id: shortId(game) }, to: "/app/game/$id" }
    : { to: "/app/review" };
  const steps: Array<{ isDone: boolean; name: string } & Pick<LinkProps, "params" | "to">> = [
    { isDone: reviewed.length > 0, name: text.game, ...review },
    { isDone: sawMasters, name: text.coaches, to: "/app/coaches" },
    ...(api
      ? [{ isDone: Boolean(account), name: text.nickname, to: "/app/profile" as const }]
      : []),
  ];
  if (isStepsClosed || steps.every(({ isDone }) => isDone)) {
    return null;
  }
  return (
    <section className="rounded-lg bg-card p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base">{text.title}</h2>
        <Button
          className="min-h-11 px-3 text-sm"
          onClick={() => {
            visits.note({ isStepsClosed: true });
          }}
          variant="ghost"
        >
          {text.skip}
        </Button>
      </div>
      <ul>
        {steps.map(({ isDone, name, ...target }) => (
          <li key={name}>
            <Link
              className="flex min-h-11 items-center gap-2.5 text-sm hover:underline"
              {...target}
            >
              <Icon className="size-6" name={isDone ? "acerto" : "pendente"} />
              {name}
              {isDone && <span className="sr-only">, {text.done}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
