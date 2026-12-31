import { topicText } from "@chess/coach";
import { buttonVariants } from "@chess/ui/components/button";
import { Coach } from "@chess/ui/components/drawing";
import { Link } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { useEffect } from "react";
import { currentLanguage, t } from "../i18n/language.ts";
import { byTopic } from "../lib/lessons.ts";
import type { CoachInfo } from "../lib/coaches.ts";
import { COACHES } from "../lib/coaches.ts";
import { useStore } from "../lib/store.ts";
import { visits } from "../lib/visits.ts";
import { Layout } from "../parts/layout.tsx";

function Master({ coach }: { coach: CoachInfo }): ReactElement {
  const text = t().coaches;
  const lessons = byTopic(useStore());
  return (
    <li className="flex flex-col rounded-lg bg-card p-6">
      <div className="flex items-center gap-4">
        <Coach className="size-24" name={coach.drawing} />
        <div>
          <h2>{coach.name}</h2>
          <p>{text.subjects[coach.drawing]}</p>
        </div>
      </div>
      <ul className="mt-4 mb-6 grid gap-3">
        {coach.topics.map((topic) => {
          const { rule, title } = topicText(topic, currentLanguage());
          const mine = lessons.get(topic) ?? [];
          return (
            <li key={topic}>
              <b>{title}</b>
              <p>{rule}</p>
              {mine[0] && (
                <Link
                  className="inline-block py-2 font-semibold underline"
                  params={{ id: mine[0].id }}
                  to="/app/lesson/$id"
                >
                  {text.lessons(mine.length)}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      <Link
        className={buttonVariants({ className: "mt-auto", variant: "outline" })}
        search={{ coach: coach.drawing }}
        to="/app/play"
      >
        {text.playWith(coach.name)}
      </Link>
      <p className="mt-3 text-sm text-muted-foreground">{text.fictional(coach.inspiredBy)}</p>
    </li>
  );
}

export function Masters(): ReactElement {
  useEffect(() => {
    visits.note({ sawMasters: true });
  }, []);
  return (
    <Layout>
      <div className="w-full max-w-240 animate-rise">
        <h1 className="text-[32px]/9">{t().coaches.title}</h1>
        <p className="mt-2 text-lg text-muted-foreground">{t().coaches.text}</p>
        <ul className="mt-6 grid gap-4 lg:grid-cols-2">
          {COACHES.map((coach) => (
            <Master coach={coach} key={coach.drawing} />
          ))}
        </ul>
      </div>
    </Layout>
  );
}
