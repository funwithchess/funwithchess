import type { PlayedGame } from "@chess/coach";
import { isPlayerNotFound, usernameSchema } from "@chess/coach";
import { Button, buttonVariants } from "@chess/ui/components/button";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { useEffect, useState } from "react";
import { t } from "../i18n/language.ts";
import { accountQuery } from "../lib/account.ts";
import { dueLessons, store, useStore } from "../lib/store.ts";
import { greeting } from "../lib/words.ts";
import { FirstSteps } from "../parts/first-steps.tsx";
import { GameRow } from "../parts/game-row.tsx";
import { Layout } from "../parts/layout.tsx";
import { PaceTiles } from "../parts/pace.tsx";
import { Loading, PageState } from "../parts/page-state.tsx";
import { rankingQuery, RankRow } from "../parts/ranking.tsx";
import { COUNT, gamesOf, shortId } from "./games.ts";

const REST = 10_000;
const LEADERS = 5;

function ChangePlayer({ name }: { name: string }): ReactElement {
  return (
    <Button onClick={store.forgetPlayer} variant="outline">
      {name}
    </Button>
  );
}

function AskPlayer(): ReactElement {
  const text = t().home;
  const [isWrong, setWrong] = useState(false);
  return (
    <form
      className="grid w-full max-w-105 animate-rise content-center gap-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const typed = usernameSchema.safeParse(new FormData(event.currentTarget).get("username"));
        setWrong(!typed.success);
        if (typed.success) {
          store.setUsername(typed.data);
        }
      }}
    >
      <h1 className="text-[32px]/9">{text.askTitle}</h1>
      <p className="text-lg text-muted-foreground">{text.askText}</p>
      <label className="grid gap-2 font-semibold">
        {text.askLabel}
        <input
          aria-describedby={isWrong ? "username-error" : undefined}
          aria-invalid={isWrong}
          autoCapitalize="none"
          autoComplete="username"
          className="min-h-13 rounded-md border-2 border-border bg-card px-4 text-lg font-normal focus:border-foreground focus:outline-none aria-invalid:border-destructive"
          name="username"
          spellCheck={false}
        />
      </label>
      {isWrong && (
        <p className="text-destructive" id="username-error" role="alert">
          {t().common.usernameRule}
        </p>
      )}
      <Button type="submit">{text.askButton}</Button>
      <p className="text-sm text-muted-foreground">{text.askPrivacy}</p>
    </form>
  );
}

/** Looks for new games now. It rests between two requests, so Chess.com is not flooded. */
function Refresh({ username }: { username: string }): ReactElement {
  const text = t().home;
  const { data: games, isError, isFetching, refetch } = useQuery(gamesOf(username));
  const [isResting, setResting] = useState(false);
  const [newestBefore, setNewestBefore] = useState<string | null>(null);
  useEffect(() => {
    if (!isResting) {
      return;
    }
    const timer = setTimeout(() => {
      setResting(false);
    }, REST);
    return () => {
      clearTimeout(timer);
    };
  }, [isResting]);
  const isBusy = isFetching || isResting;
  const answer = isError
    ? t().common.chessComSilent
    : games?.[0]?.id === newestBefore
      ? text.refreshedNone
      : text.refreshed;
  return (
    <div className="mb-1 flex min-h-12.5 flex-wrap items-center justify-between gap-x-3">
      <h2>{text.games}</h2>
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted-foreground" role="status">
          {isFetching ? text.searching : newestBefore !== null && answer}
        </span>
        <Button
          aria-label={text.refresh}
          className="px-3.5"
          disabled={isBusy}
          onClick={() => {
            setNewestBefore(games?.[0]?.id ?? "");
            setResting(true);
            void refetch();
          }}
          variant="outline"
        >
          <svg
            aria-hidden
            className={isFetching ? "animate-spin" : undefined}
            fill="none"
            height="22"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.25"
            viewBox="0 0 24 24"
            width="22"
          >
            <path d="M20 5v5h-5M4 19v-5h5M5.5 9a7 7 0 0 1 12-2.5L20 10M18.5 15a7 7 0 0 1-12 2.5L4 14" />
          </svg>
        </Button>
      </div>
    </div>
  );
}

/** The top of the week and the person's own place. Only for who chose to take part. */
function Leaders(): ReactElement | null {
  const { data: account } = useQuery(accountQuery);
  const isRanked = account?.isRanked === true;
  const { data: week } = useQuery({ ...rankingQuery("all"), enabled: isRanked });
  if (!isRanked || !week?.length) {
    return null;
  }
  return (
    <section className="rounded-lg bg-card p-4">
      <h2 className="text-base">{t().ranking.ofTheWeek}</h2>
      <ol className="my-2 grid grid-cols-[minmax(0,1fr)] gap-0.5">
        {week
          .filter(({ isYou, place }) => isYou || place <= LEADERS)
          .map((row) => (
            <RankRow isSmall key={row.place} row={row} />
          ))}
      </ol>
      <Link
        className="flex min-h-11 items-center text-sm font-semibold underline"
        to="/app/ranking"
      >
        {t().ranking.see}
      </Link>
    </section>
  );
}

function Today({ games, username }: { games: Array<PlayedGame>; username: string }): ReactElement {
  const text = t().home;
  const state = useStore();
  const [now] = useState(Date.now);
  const [due] = dueLessons(state, now);
  const [shown, setShown] = useState(COUNT);
  const latest = games.slice(0, shown);
  const next = games.slice(0, COUNT).find(({ id }) => !state.reviewed.includes(id));
  return (
    <div className="grid w-full max-w-280 animate-rise content-start gap-6 xl:grid-cols-[minmax(0,1fr)_272px]">
      <div className="grid min-w-0 content-start gap-6">
        <h1 className="text-[32px]/9">{greeting(now)}</h1>
        <PaceTiles games={games} now={now} />
        {(due || next) && (
          <section className="grid gap-4 rounded-lg bg-card p-6">
            <h2>{due ? text.dueTitle : text.newTitle}</h2>
            <p>{due ? text.dueText : text.newText}</p>
            {due ? (
              <Link className={buttonVariants()} params={{ id: due.id }} to="/app/lesson/$id">
                {text.dueAction}
              </Link>
            ) : (
              next && (
                <Link
                  className={buttonVariants()}
                  params={{ id: shortId(next) }}
                  to="/app/game/$id"
                >
                  {text.newAction}
                </Link>
              )
            )}
          </section>
        )}
        <section className="@container grid gap-2">
          <Refresh username={username} />
          {latest.map((game) => (
            <GameRow
              game={game}
              isReviewed={state.reviewed.includes(game.id)}
              key={game.id}
              now={now}
            />
          ))}
          {games.length > shown && (
            <Button
              className="justify-self-start"
              onClick={() => {
                setShown(shown + COUNT);
              }}
              variant="outline"
            >
              {t().common.moreGames}
            </Button>
          )}
        </section>
        <Button className="justify-self-start px-3" onClick={store.forgetPlayer} variant="ghost">
          {text.changePlayer}
        </Button>
      </div>
      <aside className="grid min-w-0 content-start gap-4">
        <FirstSteps game={next} />
        <Leaders />
      </aside>
    </div>
  );
}

function PlayerHome({ username }: { username: string }): ReactElement {
  const text = t().home;
  const { data: games, error, refetch } = useQuery(gamesOf(username));
  if (games) {
    return games.length > 0 ? (
      <Today games={games} username={username} />
    ) : (
      <PageState scene="vazio-inicio" text={text.emptyText} title={t().common.noRecentGames}>
        <Button onClick={() => void refetch()}>{text.emptyAction}</Button>
        <ChangePlayer name={text.changePlayer} />
      </PageState>
    );
  }
  if (isPlayerNotFound(error)) {
    return (
      <PageState isError scene="erro-usuario" text={text.unknownText} title={text.unknownTitle}>
        <Button onClick={store.forgetPlayer}>{text.fixName}</Button>
      </PageState>
    );
  }
  if (error) {
    return (
      <PageState isError scene="erro-inicio" text={text.failedText} title={text.failedTitle}>
        <Button onClick={() => void refetch()}>{t().common.tryAgain}</Button>
        <Link className={buttonVariants({ variant: "outline" })} to="/app/review">
          {text.seeLessons}
        </Link>
      </PageState>
    );
  }
  return (
    <Loading text={t().common.talkingToChessCom} title={text.searchingGames}>
      <ChangePlayer name={text.changePlayer} />
    </Loading>
  );
}

export function Home(): ReactElement {
  const { username } = useStore();
  return (
    <Layout>{username ? <PlayerHome key={username} username={username} /> : <AskPlayer />}</Layout>
  );
}
