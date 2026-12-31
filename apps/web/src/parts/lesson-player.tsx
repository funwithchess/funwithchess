import type { Lesson, Moment } from "@chess/coach";
import { writeLesson } from "@chess/coach";
import type { Mark } from "@chess/ui/components/board";
import { Board } from "@chess/ui/components/board";
import { Button } from "@chess/ui/components/button";
import { Coach, Icon } from "@chess/ui/components/drawing";
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import type { ReactElement, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { currentLanguage, t } from "../i18n/language.ts";
import { closeLive, positionOf } from "../lib/analysis.ts";
import { after, judge, targetsFrom } from "../lib/attempt.ts";
import { coachFor } from "../lib/coaches.ts";
import { percent } from "../lib/words.ts";
import { BoardFrame } from "./board-frame.tsx";

const RETURN_AFTER = 1100;
const REPLY_AFTER = 700;
const HINT_AT = 2;
const ANSWER_AT = 3;

interface View {
  fen: string;
  marks: Partial<Record<string, Mark>>;
}

type Phase =
  | { kind: "ask" }
  | { kind: "moving" }
  | { kind: "near"; text: string }
  | { kind: "solved"; shown: boolean };

function marksOf(uci: string | undefined, mark: Mark): View["marks"] {
  return uci ? { [uci.slice(0, 2)]: mark, [uci.slice(2, 4)]: mark } : {};
}

function nearText(isPlayed: boolean, tries: number, { consequence, question }: Lesson): string {
  const text = t().lesson;
  if (isPlayed) {
    return text.nearPlayed(consequence);
  }
  return tries >= HINT_AT ? text.nearHint : text.nearBetter(question);
}

function useTimers(): (run: () => void, ms: number) => void {
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const running = timers.current;
    return () => {
      for (const timer of running) {
        clearTimeout(timer);
      }
    };
  }, []);
  return (run, ms) => {
    timers.current.add(setTimeout(run, ms));
  };
}

/** The person's chance of winning after a tried move. The lesson knows some; the engine the rest. */
function useChance(moment: Moment, tried: string | null): number | null {
  const isPlayed = tried !== null && moment.played.uci.startsWith(tried);
  const isKnown = tried === null || isPlayed;
  const fen = tried === null ? moment.fen : after(moment.fen, tried);
  const { data } = useQuery({ ...positionOf(fen), enabled: !isKnown });
  useEffect(() => closeLive, []);
  if (isPlayed) {
    return moment.winAfter;
  }
  const white = data?.whiteChance;
  return white === undefined ? null : moment.color === "w" ? white : 100 - white;
}

function Chance({ from, to }: { from: number; to: number | null }): ReactElement {
  const isWorse = to !== null && Math.round(to) < Math.round(from);
  return (
    <p className="text-muted-foreground">
      {t().lesson.chance} <b className="text-foreground">{percent(from)}</b>
      {isWorse && (
        <b className="text-near">
          {" "}
          <span aria-hidden>▼</span>
          <span className="sr-only">{t().lesson.chanceFalls}</span> {percent(to)}
        </b>
      )}
    </p>
  );
}

/** Think, try, understand. `onDone` hears whether the first try was right. */
export function LessonPlayer({
  actionName,
  moment,
  onClose,
  onDone,
  step,
}: {
  actionName: string;
  moment: Moment;
  onClose: () => void;
  onDone: (remembered: boolean) => void;
  step?: ReactNode;
}): ReactElement {
  const lesson = writeLesson(moment, currentLanguage());
  const coach = coachFor(lesson.topic);
  const start: View = { fen: moment.fen, marks: marksOf(moment.previous?.uci, "last") };
  const [view, setView] = useState(start);
  const [phase, setPhase] = useState<Phase>({ kind: "ask" });
  const [tries, setTries] = useState(0);
  const [tried, setTried] = useState<string | null>(null);
  const triedChance = useChance(moment, tried);
  const later = useTimers();
  const canMove = phase.kind === "ask" || phase.kind === "near";
  const bestFrom = moment.best.uci.slice(0, 2);

  const solve = (uci: string, shown: boolean): void => {
    setTried(null);
    setView({ fen: after(moment.fen, uci), marks: marksOf(uci, "good") });
    setPhase({ kind: "solved", shown });
  };

  const tryMove = (from: string, to: string): void => {
    const verdict = judge(moment, from, to);
    const accepted = moment.accepted.find(({ uci }) => uci.startsWith(from + to));
    if (accepted) {
      solve(accepted.uci, false);
      return;
    }
    const count = tries + 1;
    setTries(count);
    setTried(from + to);
    setView({ fen: after(moment.fen, from + to), marks: marksOf(from + to, "near") });
    setPhase({ kind: "moving" });
    later(() => {
      setView(start);
      setPhase({ kind: "near", text: nearText(verdict === "played", count, lesson) });
    }, RETURN_AFTER);
  };

  const showGame = (): void => {
    const played = after(moment.fen, moment.played.uci);
    setTried(moment.played.uci);
    setView({ fen: played, marks: marksOf(moment.played.uci, "near") });
    const { reply } = moment;
    if (reply) {
      later(() => {
        setView({ fen: after(played, reply.uci), marks: marksOf(reply.uci, "risk") });
      }, REPLY_AFTER);
    }
  };

  // While the board shows a try, the bar shows what it would do to the game.
  const isAtStart = view.fen === moment.fen;
  const chance = isAtStart ? moment.winBefore : (triedChance ?? moment.winBefore);

  return (
    <main className="grid min-h-dvh grid-rows-[auto_1fr] lg:h-dvh lg:grid-cols-[minmax(0,1fr)_400px] lg:grid-rows-1">
      <div className="grid place-items-center p-3 lg:p-6">
        <BoardFrame
          className="max-w-[min(100%,calc(100dvh-280px))] min-w-78 lg:max-w-[calc(100dvh-44px)]"
          fen={view.fen}
          note={<Chance from={moment.winBefore} to={triedChance} />}
          side={moment.color}
          whiteChance={moment.color === "w" ? chance : 100 - chance}
          you={moment.color}
        >
          <Board
            fen={view.fen}
            hint={canMove && tries >= HINT_AT ? bestFrom : null}
            marks={view.marks}
            onMove={tryMove}
            side={moment.color}
            targetsFrom={canMove ? (square) => targetsFrom(moment.fen, square) : undefined}
          />
        </BoardFrame>
      </div>
      <aside className="flex flex-col bg-card lg:overflow-auto">
        <div className="flex items-center justify-between py-3 pr-3 pl-6">
          <span className="text-sm font-semibold text-muted-foreground">{step}</span>
          <Button
            aria-label={t().common.close}
            className="size-11 min-h-11 px-0"
            onClick={onClose}
            variant="ghost"
          >
            <svg
              aria-hidden
              fill="none"
              height="24"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
              width="24"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </Button>
        </div>
        <div
          className={cn(
            "flex items-center gap-4 px-6 pb-4",
            phase.kind === "solved" && "max-lg:hidden",
          )}
        >
          <Coach className="size-18" name={coach.drawing} />
          <h1>{lesson.question}</h1>
        </div>
        {phase.kind === "solved" ? (
          <Solved
            actionName={actionName}
            lesson={lesson}
            onDone={() => {
              onDone(tries === 0 && !phase.shown);
            }}
            onShowGame={showGame}
            wasShown={phase.shown}
          />
        ) : (
          <div className="flex flex-1 flex-col gap-4 px-6 pb-6">
            <div aria-live="polite">
              {phase.kind === "near" ? (
                <div className="animate-rise rounded-lg bg-near-soft p-4 text-near" key={tries}>
                  <h2>{t().lesson.near}</h2>
                  <p>{phase.text}</p>
                </div>
              ) : (
                <p className="text-lg">{t().lesson.task[moment.color]}</p>
              )}
            </div>
            {tries >= ANSWER_AT && canMove && (
              <Button
                onClick={() => {
                  solve(moment.best.uci, true);
                }}
                variant="outline"
              >
                {t().lesson.show}
              </Button>
            )}
            <p className="mt-auto text-sm text-muted-foreground">
              {t().coaches.fictional(coach.inspiredBy)}
            </p>
          </div>
        )}
      </aside>
    </main>
  );
}

function Solved({
  actionName,
  lesson,
  onDone,
  onShowGame,
  wasShown,
}: {
  actionName: string;
  lesson: Lesson;
  onDone: () => void;
  onShowGame: () => void;
  wasShown: boolean;
}): ReactElement {
  const text = t().lesson;
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus();
  }, []);
  return (
    <div className="flex flex-1 animate-rise flex-col gap-3 bg-success-soft px-6 pt-5 text-success-text lg:mt-auto lg:flex-none">
      <h2 className="flex items-center gap-3 outline-none" ref={title} tabIndex={-1}>
        {!wasShown && <Icon className="-my-2 size-18" name="acerto" playing="arrive" />}
        {wasShown ? text.shown : text.solved}
      </h2>
      {lesson.remedy && <p>{lesson.remedy}</p>}
      <p>
        {text.inTheGame(lesson.played)} {lesson.consequence}
      </p>
      <p className="text-lg font-bold">{lesson.rule}</p>
      <div className="sticky bottom-0 mt-auto grid grid-cols-2 gap-3 bg-success-soft pt-1 pb-4 lg:grid-cols-1 [&>*]:px-3">
        <Button onClick={onShowGame} variant="outline">
          {text.seeProblem}
        </Button>
        <Button onClick={onDone} variant="success">
          {actionName}
        </Button>
      </div>
    </div>
  );
}
