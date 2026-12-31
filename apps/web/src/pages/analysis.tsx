import type { Analysis, Color, Grade, Ply, Position } from "@chess/coach";
import type { BoardProps, Mark } from "@chess/ui/components/board";
import { Board } from "@chess/ui/components/board";
import { Button, buttonVariants } from "@chess/ui/components/button";
import { useQuery } from "@tanstack/react-query";
import { Link, Navigate, useParams, useSearch } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { useEffect, useMemo, useState } from "react";
import { t } from "../i18n/language.ts";
import { useAccuracy } from "../lib/accuracy.ts";
import type { Subject } from "../lib/analysis.ts";
import {
  analysisOf,
  closeLive,
  pasted,
  positionOf,
  progressOf,
  readPasted,
  subjectOf,
} from "../lib/analysis.ts";
import { targetsFrom } from "../lib/attempt.ts";
import { COACHES } from "../lib/coaches.ts";
import { asPlayedGame, table, tableId } from "../lib/play.ts";
import { useStore } from "../lib/store.ts";
import type { Walk } from "../lib/walk.ts";
import { useArrowKeys, useWalk } from "../lib/walk.ts";
import { percent, scoreName } from "../lib/words.ts";
import { BoardFrame, SideMark } from "../parts/board-frame.tsx";
import { Course } from "../parts/course.tsx";
import { Layout } from "../parts/layout.tsx";
import { GRADES, gradeName, MoveMark } from "../parts/mark.tsx";
import { BestLines, MoveList } from "../parts/moves.tsx";
import { Loading, PageState } from "../parts/page-state.tsx";
import { San } from "../parts/san.tsx";
import { gamesOf, shortId } from "./games.ts";

function Players({ subject }: { subject: Subject }): ReactElement {
  const accuracy = useAccuracy(subject);
  const order: Array<Color> = subject.color === "w" ? ["b", "w"] : ["w", "b"];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1">
      {order.map((color) => {
        const { name, rating } = subject.sides[color];
        const value = accuracy?.[color];
        return (
          <p className="flex items-center gap-2" key={color}>
            <SideMark color={color} />
            <span className="sr-only">{t().board.sides[color]}:</span>
            <b className="truncate">{name}</b>
            {rating !== null && <span className="text-muted-foreground">({rating})</span>}
            {typeof value === "number" && (
              <span className="ml-auto whitespace-nowrap text-muted-foreground">
                {t().analysis.precision} <b className="text-foreground">{percent(value)}</b>
              </span>
            )}
          </p>
        );
      })}
    </div>
  );
}

function Totals({ grades, plies }: { grades: Array<Grade>; plies: Array<Ply> }): ReactElement {
  const count = (grade: Grade, color: Color): number =>
    grades.filter((one, i) => one === grade && plies[i]?.color === color).length;
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-muted-foreground">
          <th className="text-left font-normal">{t().analysis.moves}</th>
          <th className="w-20 font-normal">{t().board.sides.w}</th>
          <th className="w-20 font-normal">{t().board.sides.b}</th>
        </tr>
      </thead>
      <tbody>
        {GRADES.map((grade) => (
          <tr key={grade}>
            <th className="flex items-center gap-2 py-0.5 text-left font-semibold">
              <MoveMark grade={grade} />
              {gradeName(grade)}
            </th>
            <td className="text-center">{count(grade, "w")}</td>
            <td className="text-center">{count(grade, "b")}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Comment({
  before,
  grade,
  ply,
}: {
  before: Position | undefined;
  grade: Grade;
  ply: Ply;
}): ReactElement {
  const best = before?.lines[0]?.san[0];
  const isBest = grade === "best" || grade === "great";
  return (
    <p className="flex flex-wrap items-center gap-x-2">
      <MoveMark className="size-6 text-sm" grade={grade} />
      <b>{gradeName(grade)}</b>
      {!isBest && best && (
        <span className="inline-flex items-center gap-1.5">
          {t().analysis.bestWas}
          <b>
            <San color={ply.color} san={best} />
          </b>
        </span>
      )}
    </p>
  );
}

const PATHS = {
  back: "M15 5l-7 7 7 7",
  end: "M6 5l7 7-7 7M18 5v14",
  flip: "M7 4v15M3 15l4 4 4-4M17 20V5M13 9l4-4 4 4",
  next: "M9 5l7 7-7 7",
  start: "M18 5l-7 7 7 7M6 5v14",
};

function Step({
  icon,
  isDisabled = false,
  name,
  onClick,
}: {
  icon: keyof typeof PATHS;
  isDisabled?: boolean;
  name: string;
  onClick: () => void;
}): ReactElement {
  return (
    <Button
      aria-label={name}
      className="min-h-11 flex-1 px-0"
      disabled={isDisabled}
      onClick={onClick}
      title={name}
      variant="outline"
    >
      <svg
        aria-hidden
        fill="none"
        height="22"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.5"
        viewBox="0 0 24 24"
        width="22"
      >
        <path d={PATHS[icon]} />
      </svg>
    </Button>
  );
}

function Controls({
  count,
  onFlip,
  walk: { at, back, go, line, next },
}: {
  count: number;
  onFlip: () => void;
  walk: Walk;
}): ReactElement {
  const text = t().analysis;
  const isTrying = line.length > 0;
  const isAtStart = at === 0 && !isTrying;
  return (
    <div className="order-first flex gap-1.5 lg:order-none">
      <Step
        icon="start"
        isDisabled={isAtStart}
        name={text.start}
        onClick={() => {
          go(0);
        }}
      />
      <Step icon="back" isDisabled={isAtStart} name={text.previous} onClick={back} />
      <Step icon="next" isDisabled={at === count || isTrying} name={text.next} onClick={next} />
      <Step
        icon="end"
        isDisabled={at === count && !isTrying}
        name={text.end}
        onClick={() => {
          go(count);
        }}
      />
      <Step icon="flip" name={text.flip} onClick={onFlip} />
    </div>
  );
}

function Waiting({ id }: { id: string }): ReactElement {
  const { data: progress } = useQuery(progressOf(id));
  return (
    <label className="grid h-18 content-center gap-2 font-semibold">
      <span role="status">{t().analysis.waiting}</span>
      <progress
        className="h-2 w-full appearance-none overflow-hidden rounded-full bg-secondary [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-secondary [&::-webkit-progress-value]:bg-primary [&::-webkit-progress-value]:transition-[inline-size]"
        value={progress}
      />
    </label>
  );
}

function marksOf(ply: Ply | undefined): Partial<Record<string, Mark>> {
  return ply ? { [ply.uci.slice(0, 2)]: "last", [ply.uci.slice(2, 4)]: "last" } : {};
}

function Overview({
  analysis,
  id,
  walk: { at, go },
}: {
  analysis: Analysis | undefined;
  id: string;
  walk: Walk;
}): ReactElement {
  return analysis ? <Course analysis={analysis} at={at} onGo={go} /> : <Waiting id={id} />;
}

/** The sign of the open move, on the square where it ended. */
function badgeOf({ at, last, line }: Walk, analysis: Analysis | undefined): BoardProps["badge"] {
  const grade = line.length === 0 ? analysis?.grades[at - 1] : undefined;
  return grade && last
    ? {
        children: <MoveMark className="size-7 text-sm shadow-md" grade={grade} />,
        square: last.uci.slice(2, 4),
      }
    : null;
}

/** What is known about the open position: from the game, or looked up for a tried move. */
function usePosition(
  { at, fen, line }: Walk,
  analysis: Analysis | undefined,
): Position | undefined {
  const isTrying = line.length > 0;
  const { data } = useQuery({ ...positionOf(fen), enabled: isTrying });
  return isTrying ? data : analysis?.positions[at];
}

/** The bar stays where it was while the next position is looked up. */
function useSteady(position: Position | undefined): Position | undefined {
  const [shown, setShown] = useState(position);
  if (position && position !== shown) {
    setShown(position);
  }
  return position ?? shown;
}

function Told({
  analysis,
  subject,
  walk,
}: {
  analysis: Analysis;
  subject: Subject;
  walk: Walk;
}): ReactElement {
  const { at, go, line } = walk;
  const { plies } = subject.game;
  if (line.length > 0) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p>{t().analysis.trying}</p>
        <Button
          className="min-h-11 px-3"
          onClick={() => {
            go(at);
          }}
          variant="outline"
        >
          {t().analysis.backToGame}
        </Button>
      </div>
    );
  }
  const ply = plies[at - 1];
  const grade = analysis.grades[at - 1];
  return ply && grade ? (
    <Comment before={analysis.positions[at - 1]} grade={grade} ply={ply} />
  ) : (
    <Totals grades={analysis.grades} plies={plies} />
  );
}

function Analysing({
  lessonId,
  subject,
}: {
  /** Set when the game is the person's own, so its mistakes can become lessons. */
  lessonId: string | null;
  subject: Subject;
}): ReactElement {
  const text = t().analysis;
  const { game, id } = subject;
  const { data: analysis, error, refetch } = useQuery(analysisOf(subject));
  const walk = useWalk(game);
  const { at, attempt, fen, go, last, line } = walk;
  const [side, setSide] = useState(subject.color);
  const position = usePosition(walk, analysis);
  const steady = useSteady(position);
  useArrowKeys(walk);
  useEffect(() => closeLive, []);
  const turn: Color = fen.split(" ")[1] === "b" ? "b" : "w";
  const isOpen = at > 0 || line.length > 0;
  return (
    <div className="grid w-full max-w-350 animate-rise content-start gap-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-6">
      <h1 className="sr-only">{text.title}</h1>
      <BoardFrame
        className="mx-auto lg:max-w-[calc(100dvh-64px)]"
        fen={fen}
        label={steady ? scoreName(steady.score) : null}
        side={side}
        whiteChance={steady?.whiteChance ?? 50}
      >
        <Board
          arrow={position?.lines[0]?.uci ?? null}
          badge={badgeOf(walk, analysis)}
          fen={fen}
          marks={marksOf(last)}
          onMove={(from, to) => {
            attempt(from + to);
          }}
          side={side}
          targetsFrom={(square) => targetsFrom(fen, square)}
        />
      </BoardFrame>
      <aside className="flex flex-col gap-4 rounded-lg bg-card p-4 lg:sticky lg:top-6 lg:h-[calc(100dvh-48px)]">
        <Players subject={subject} />
        {error ? (
          <div className="grid gap-2" role="alert">
            <p>{text.failed}</p>
            <Button onClick={() => void refetch()}>{t().common.tryAgain}</Button>
          </div>
        ) : (
          <Overview analysis={analysis} id={id} walk={walk} />
        )}
        <Controls
          count={game.plies.length}
          onFlip={() => {
            setSide(side === "w" ? "b" : "w");
          }}
          walk={walk}
        />
        {analysis && (
          <div aria-live="polite">
            <Told analysis={analysis} subject={subject} walk={walk} />
          </div>
        )}
        {isOpen && <BestLines onTry={attempt} position={position} turn={turn} />}
        <MoveList at={at} grades={analysis?.grades} onGo={go} plies={game.plies} />
        <div className="flex flex-wrap gap-2 [&>*]:flex-1 [&>*]:px-3">
          {lessonId && (
            <Link className={buttonVariants()} params={{ id: lessonId }} to="/app/game/$id">
              {text.train}
            </Link>
          )}
          <Link className={buttonVariants({ variant: "outline" })} to="/app/analysis">
            {text.another}
          </Link>
        </div>
      </aside>
    </div>
  );
}

function Missing(): ReactElement {
  return (
    <PageState
      isError
      scene="erro-inicio"
      text={t().analysis.missingText}
      title={t().analysis.missingTitle}
    >
      <Link className={buttonVariants()} to="/app/analysis">
        {t().analysis.missingAction}
      </Link>
    </PageState>
  );
}

function FromChessCom({
  id,
  isMine,
  player,
}: {
  id: string;
  isMine: boolean;
  player: string;
}): ReactElement {
  const { data: games, error } = useQuery(gamesOf(player));
  const played = games?.find((one) => shortId(one) === id);
  const subject = useMemo(() => {
    try {
      return played ? subjectOf(played, { name: player, rating: played.rating }) : null;
    } catch {
      return null;
    }
  }, [played, player]);
  if (subject) {
    return <Analysing lessonId={isMine ? id : null} subject={subject} />;
  }
  return games || error ? (
    <Missing />
  ) : (
    <Loading text={t().common.talkingToChessCom} title={t().analysis.searching} />
  );
}

/** Games that are already in this browser: against a master, or pasted. */
function useHere(id: string): { isMine: boolean; subject: Subject } | null {
  const played = table.use();
  const text = pasted.use();
  return useMemo(() => {
    const mine = played && tableId(played) === id ? asPlayedGame(played) : null;
    if (mine) {
      const name = COACHES.find(({ drawing }) => drawing === mine.opponent)?.name ?? mine.opponent;
      const subject = subjectOf(
        { ...mine, opponent: name },
        { name: t().analysis.you, rating: null },
      );
      return { isMine: true, subject };
    }
    const game = text?.id === id ? readPasted(text.pgn) : null;
    return (
      game && {
        isMine: false,
        subject: {
          accuracy: null,
          color: "w",
          game,
          id,
          sides: {
            b: { name: game.black === "?" ? t().board.sides.b : game.black, rating: null },
            w: { name: game.white === "?" ? t().board.sides.w : game.white, rating: null },
          },
        },
      }
    );
  }, [id, played, text]);
}

function Open(): ReactElement {
  const { id } = useParams({ from: "/app/analysis/$id" });
  const { player: asked } = useSearch({ from: "/app/analysis/$id" });
  const { username } = useStore();
  const here = useHere(id);
  if (here) {
    return <Analysing lessonId={here.isMine ? id : null} subject={here.subject} />;
  }
  const player = asked ?? username;
  return player ? (
    <FromChessCom id={id} isMine={!asked} player={player} />
  ) : (
    <Navigate to="/app/analysis" />
  );
}

export function AnalysisPage(): ReactElement {
  const { id } = useParams({ from: "/app/analysis/$id" });
  return (
    <Layout className="md:p-6">
      <Open key={id} />
    </Layout>
  );
}
