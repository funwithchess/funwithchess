import type { PlayedGame } from "@chess/coach";
import { Button, buttonVariants } from "@chess/ui/components/button";
import { Icon } from "@chess/ui/components/drawing";
import { useQuery } from "@tanstack/react-query";
import { Link, Navigate, useNavigate, useParams } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { useEffect, useState } from "react";
import { t } from "../i18n/language.ts";
import { accountQuery } from "../lib/account.ts";
import { api } from "../lib/api.ts";
import { asPlayedGame, table, tableId } from "../lib/play.ts";
import { store, useStore } from "../lib/store.ts";
import { visits } from "../lib/visits.ts";
import { LessonPlayer } from "../parts/lesson-player.tsx";
import { Loading, PageState } from "../parts/page-state.tsx";
import { gamesOf, reviewOf, shortId } from "./games.ts";

const FULL = "grid min-h-dvh place-items-center p-6";

function BackHome(): ReactElement {
  return (
    <Link className={buttonVariants({ variant: "outline" })} to="/app">
      {t().common.backHome}
    </Link>
  );
}

function CleanGame({ game }: { game: PlayedGame }): ReactElement {
  useEffect(() => {
    store.finishGame(game.id);
  }, [game.id]);
  return (
    <div className="grid max-w-130 animate-rise justify-items-center gap-2 text-center">
      <Icon className="mb-4 size-42 drawing-active" name="trofeu" playing="arrive" />
      <h1 className="text-[32px]/9">{t().game.cleanTitle}</h1>
      <p className="text-lg text-muted-foreground">{t().game.cleanText}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Link className={buttonVariants()} to="/app">
          {t().common.backHome}
        </Link>
        <Link
          className={buttonVariants({ variant: "outline" })}
          params={{ id: shortId(game) }}
          to="/app/analysis/$id"
        >
          {t().game.seeAnalysis}
        </Link>
      </div>
    </div>
  );
}

function Review({ game }: { game: PlayedGame }): ReactElement {
  const navigate = useNavigate();
  const text = t().game;
  const [index, setIndex] = useState(0);
  const { data: moments, error, refetch } = useQuery(reviewOf(game));
  const { data: account } = useQuery(accountQuery);
  if (error) {
    return (
      <div className={FULL}>
        <PageState isError scene="erro-inicio" text={text.failedText} title={text.failedTitle}>
          <Button onClick={() => void refetch()}>{t().common.tryAgain}</Button>
          <BackHome />
        </PageState>
      </div>
    );
  }
  if (!moments) {
    return (
      <div className={FULL}>
        <Loading text={text.reviewingText} title={text.reviewingTitle}>
          <BackHome />
        </Loading>
      </div>
    );
  }
  const moment = moments[index];
  if (!moment) {
    return (
      <div className={FULL}>
        <CleanGame game={game} />
      </div>
    );
  }
  return (
    <LessonPlayer
      actionName={text.keep}
      key={index}
      moment={moment}
      onClose={() => void navigate({ to: "/app" })}
      onDone={() => {
        store.save(moment, Date.now());
        if (index + 1 < moments.length) {
          setIndex(index + 1);
        } else {
          store.finishGame(game.id);
          const isOffered = !api || account || visits.get().isAccountOffered;
          void navigate(
            isOffered ? { to: "/app/review" } : { search: { lesson: "1" }, to: "/app/sign-in" },
          );
        }
      }}
      step={moments.length > 1 ? text.lessonOf(index + 1, moments.length) : text.lesson}
    />
  );
}

function FindGame({ id, username }: { id: string; username: string }): ReactElement {
  const { data: games, error } = useQuery(gamesOf(username));
  const game = games?.find((one) => shortId(one) === id);
  if (game) {
    return <Review game={game} />;
  }
  if (games || error) {
    return (
      <div className={FULL}>
        <PageState
          isError
          scene="erro-inicio"
          text={t().game.missingText}
          title={t().game.missingTitle}
        >
          <BackHome />
        </PageState>
      </div>
    );
  }
  return (
    <div className={FULL}>
      <Loading text={t().common.talkingToChessCom} title={t().game.searching}>
        <BackHome />
      </Loading>
    </div>
  );
}

export function GamePage(): ReactElement {
  const { id } = useParams({ from: "/app/game/$id" });
  const { username } = useStore();
  const played = table.get();
  const withMaster = played && tableId(played) === id ? asPlayedGame(played) : null;
  if (withMaster) {
    return <Review game={withMaster} />;
  }
  return username ? <FindGame id={id} username={username} /> : <Navigate to="/app" />;
}
