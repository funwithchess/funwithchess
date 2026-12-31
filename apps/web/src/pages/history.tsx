import type { SavedLesson } from "@chess/coach";
import { topicText, writeLesson } from "@chess/coach";
import { buttonVariants } from "@chess/ui/components/button";
import { Coach } from "@chess/ui/components/drawing";
import { Link, Navigate, useNavigate, useParams } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { useState } from "react";
import { currentLanguage, t } from "../i18n/language.ts";
import { coachFor } from "../lib/coaches.ts";
import { habit, isLearned } from "../lib/lessons.ts";
import { store, useStore } from "../lib/store.ts";
import { returnText } from "../lib/words.ts";
import { Layout } from "../parts/layout.tsx";
import { LessonPlayer } from "../parts/lesson-player.tsx";
import { PageState } from "../parts/page-state.tsx";

function LessonRow({
  lesson: { id, moment, recall },
  now,
}: {
  lesson: SavedLesson;
  now: number;
}): ReactElement {
  const { rule, title, topic } = writeLesson(moment, currentLanguage());
  return (
    <Link
      className="flex items-center gap-4 rounded-md bg-card px-4 py-3 hover:inset-ring-2 hover:inset-ring-foreground active:scale-99"
      params={{ id }}
      to="/app/lesson/$id"
    >
      <Coach className="size-14" name={coachFor(topic).drawing} />
      <span className="min-w-0 flex-1">
        <b className="block">{title}</b>
        <span className="block">{rule}</span>
        <span className="block text-sm text-muted-foreground">{returnText(recall, now)}</span>
      </span>
    </Link>
  );
}

const FILTERS = ["all", "learning", "learned"] as const;
type Filter = (typeof FILTERS)[number];

const GROUPS = ["today", "tomorrow", "week", "later", "known"] as const;
type Group = (typeof GROUPS)[number];

const DAY = 86_400_000;

function groupOf({ recall: { due } }: SavedLesson, now: number): Group {
  if (due === null) {
    return "known";
  }
  const endOfToday = new Date(now).setHours(24, 0, 0, 0);
  if (due < endOfToday) {
    return "today";
  }
  if (due < endOfToday + DAY) {
    return "tomorrow";
  }
  return due < endOfToday + 6 * DAY ? "week" : "later";
}

function Habit(): ReactElement | null {
  const most = habit(useStore());
  const next = most?.lessons[0];
  if (!most || !next) {
    return null;
  }
  const { rule, title } = topicText(most.topic, currentLanguage());
  return (
    <section className="flex flex-wrap items-center gap-4 rounded-lg bg-card p-6">
      <Coach className="size-18" name={coachFor(most.topic).drawing} />
      <div className="min-w-0 flex-1 basis-60">
        <p className="text-sm font-semibold text-muted-foreground">{t().history.most}</p>
        <h2>{title}</h2>
        <p>{rule}</p>
      </div>
      <Link className={buttonVariants()} params={{ id: next.id }} to="/app/lesson/$id">
        {t().history.practise}
      </Link>
    </section>
  );
}

function Lessons({ lessons }: { lessons: Array<SavedLesson> }): ReactElement {
  const text = t().history;
  const [now] = useState(Date.now);
  const [filter, setFilter] = useState<Filter>("all");
  const shown = lessons.filter(
    (lesson) => filter === "all" || isLearned(lesson) === (filter === "learned"),
  );
  const groups = Map.groupBy(shown, (lesson) => groupOf(lesson, now));
  return (
    <div className="grid w-full max-w-200 animate-rise content-start gap-6">
      <h1 className="text-[32px]/9">{text.title}</h1>
      <Habit />
      <div aria-label={t().common.show} className="flex gap-2" role="group">
        {FILTERS.map((id) => (
          <button
            aria-pressed={filter === id}
            className="min-h-11 cursor-pointer rounded-md bg-card px-4 font-semibold hover:inset-ring-2 hover:inset-ring-foreground aria-pressed:bg-foreground aria-pressed:text-background"
            key={id}
            onClick={() => {
              setFilter(id);
            }}
            type="button"
          >
            {text.filters[id]}
          </button>
        ))}
      </div>
      {GROUPS.map((name) => {
        const group = groups.get(name);
        return (
          group && (
            <section className="grid gap-2" key={name}>
              <h2 className="mb-1">{text.groups[name]}</h2>
              {group.map((lesson) => (
                <LessonRow key={lesson.id} lesson={lesson} now={now} />
              ))}
            </section>
          )
        );
      })}
      {shown.length === 0 && (
        <p className="rounded-md bg-card p-4 text-muted-foreground">{text.nothing}</p>
      )}
    </div>
  );
}

export function History(): ReactElement {
  const { lessons } = useStore();
  return (
    <Layout>
      {lessons.length > 0 ? (
        <Lessons lessons={lessons} />
      ) : (
        <PageState
          scene="vazio-historico"
          text={t().history.emptyText}
          title={t().history.emptyTitle}
        >
          <Link className={buttonVariants()} to="/app">
            {t().history.emptyAction}
          </Link>
        </PageState>
      )}
    </Layout>
  );
}

export function RecallPage(): ReactElement {
  const { id } = useParams({ from: "/app/lesson/$id" });
  const navigate = useNavigate();
  const lesson = useStore().lessons.find((one) => one.id === id);
  if (!lesson) {
    return <Navigate to="/app/review" />;
  }
  return (
    <LessonPlayer
      actionName={t().history.finish}
      moment={lesson.moment}
      onClose={() => void navigate({ to: "/app/review" })}
      onDone={(remembered) => {
        store.recall(id, remembered, Date.now());
        void navigate({ to: "/app/review" });
      }}
      step={t().history.filters.learning}
    />
  );
}
