import type { PlayedGame } from "@chess/coach";
import { Icon, Piece } from "@chess/ui/components/drawing";
import type { LinkProps } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { t } from "../i18n/language.ts";
import { useAccuracy } from "../lib/accuracy.ts";
import { controlName, percent, resultName, startName, timeName } from "../lib/words.ts";
import { shortId } from "../pages/games.ts";
import { Flag } from "./flag.tsx";

function Precision({ game }: { game: PlayedGame }): ReactElement {
  const text = t().row;
  const accuracy = useAccuracy(game);
  const [mine, rival] =
    game.color === "w" ? [accuracy?.w, accuracy?.b] : [accuracy?.b, accuracy?.w];
  return (
    <span>
      {typeof mine === "number" && typeof rival === "number" && (
        <>
          <span className="@3xl:sr-only">{text.precision} </span>
          <b className="font-semibold text-foreground @3xl:block">{percent(mine)}</b>
          <span className="@3xl:hidden"> {text.and} </span>
          <span className="sr-only @3xl:not-sr-only">{text.rival} </span>
          {percent(rival)}
        </>
      )}
    </span>
  );
}

/** One game of a list. It opens the lesson, or the full analysis when `opens` says so. */
export function GameRow({
  game,
  isReviewed = false,
  now,
  opens = "lesson",
  player,
}: {
  game: PlayedGame;
  isReviewed?: boolean;
  now: number;
  opens?: "analysis" | "lesson";
  /** Whose games these are, when they are not the person's own. */
  player?: string | undefined;
}): ReactElement {
  const {
    color,
    endedAt,
    moves,
    opponent,
    opponentRating,
    result,
    startedAt,
    timeClass,
    timeControl,
  } = game;
  const text = t().row;
  // A daily game lasts weeks, and lists follow the day it ended.
  const time = timeClass === "daily" ? endedAt : startedAt;
  const target: Pick<LinkProps, "params" | "search" | "to"> = {
    params: { id: shortId(game) },
    ...(opens === "analysis" && player && { search: { player } }),
    to: opens === "analysis" ? "/app/analysis/$id" : "/app/game/$id",
  };
  return (
    <Link
      className="grid min-h-20 grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-x-3 rounded-md bg-card px-4 py-3 hover:inset-ring-2 hover:inset-ring-foreground active:scale-99 @3xl:grid-cols-[40px_minmax(0,1fr)_96px_72px_72px_116px_36px]"
      {...target}
    >
      <Piece className="size-10 rounded-md dark:bg-board-light" color={color} type="p" />
      <span className="min-w-0">
        <b className="block">
          {resultName(result)}
          <span className="sr-only">, {text.playedWith[color]}</span>
        </b>
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <span className="truncate">{text.against(opponent)}</span>
          {opponentRating !== null && <span>({opponentRating})</span>}
          <Flag username={opponent} />
        </span>
      </span>
      <span className="col-span-2 col-start-2 row-start-2 flex flex-wrap gap-x-3 text-sm text-muted-foreground @3xl:contents">
        <span className="@3xl:text-foreground">
          <b className="font-semibold @3xl:block">{timeName(timeClass)}</b>{" "}
          {timeControl && controlName(timeControl)}
        </span>
        <Precision game={game} />
        <span>{text.moves(moves)}</span>
        <time dateTime={new Date(time).toISOString()}>{startName(time, now)}</time>
      </span>
      <span className="col-start-3 row-start-1 @3xl:col-start-7">
        {isReviewed && (
          <>
            <Icon className="size-9" name="acerto" />
            <span className="sr-only">{text.reviewed}</span>
          </>
        )}
      </span>
    </Link>
  );
}
