import { Button, buttonVariants } from "@chess/ui/components/button";
import { Icon } from "@chess/ui/components/drawing";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { useState } from "react";
import { t } from "../i18n/language.ts";
import { accountQuery } from "../lib/account.ts";
import { useRankedChoice } from "../lib/ranked.ts";
import { ProfileFrame } from "../parts/profile-head.tsx";
import { Loading, PageState } from "../parts/page-state.tsx";
import type { Scope } from "../parts/ranking.tsx";
import { rankingQuery, RankRow } from "../parts/ranking.tsx";

const SCOPES: Array<Scope> = ["all", "similar"];

const CENTER = "grid justify-items-center py-6";

function Invitation({ nickname }: { nickname: string }): ReactElement {
  const text = t().ranking;
  const choice = useRankedChoice();
  return (
    <section className="grid justify-items-center gap-3 rounded-lg bg-card p-8 text-center">
      <Icon className="size-24" name="trofeu" />
      <h2>{text.inviteTitle}</h2>
      <p className="max-w-100 text-muted-foreground">{text.inviteText}</p>
      {choice.isError && (
        <p className="text-destructive" role="alert">
          {text.joinFailed}
        </p>
      )}
      <Button
        disabled={choice.isPending}
        onClick={() => {
          choice.mutate(true);
        }}
      >
        {text.join(nickname)}
      </Button>
    </section>
  );
}

function Week(): ReactElement {
  const text = t().ranking;
  const choice = useRankedChoice();
  const [scope, setScope] = useState<Scope>("all");
  const week = useQuery(rankingQuery(scope));
  if (week.isError) {
    return (
      <div className={CENTER}>
        <PageState isError scene="erro-ranking" text={text.failedText} title={text.failedTitle}>
          <Button onClick={() => void week.refetch()}>{t().common.tryAgain}</Button>
        </PageState>
      </div>
    );
  }
  if (!week.data) {
    return (
      <div className={CENTER}>
        <Loading text={text.loadingText} title={text.loadingTitle} />
      </div>
    );
  }
  return (
    <section className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <div aria-label={t().common.show} className="flex gap-2" role="group">
        {SCOPES.map((id) => (
          <button
            aria-pressed={scope === id}
            className="min-h-11 cursor-pointer rounded-md bg-card px-4 font-semibold hover:inset-ring-2 hover:inset-ring-foreground aria-pressed:bg-foreground aria-pressed:text-background"
            key={id}
            onClick={() => {
              setScope(id);
            }}
            type="button"
          >
            {text.scopes[id]}
          </button>
        ))}
      </div>
      {week.data.length > 0 ? (
        <div>
          <h2>{text.title}</h2>
          <p className="text-muted-foreground">{text.text}</p>
          <ol className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-1">
            {week.data.map((row) => (
              <RankRow key={row.place} row={row} />
            ))}
          </ol>
        </div>
      ) : (
        <div className={CENTER}>
          <PageState scene="vazio-ranking" text={text.emptyText} title={text.emptyTitle}>
            <Link className={buttonVariants()} to="/app/review">
              {t().home.seeLessons}
            </Link>
          </PageState>
        </div>
      )}
      <Button
        className="justify-self-start px-3"
        disabled={choice.isPending}
        onClick={() => {
          choice.mutate(false);
        }}
        variant="ghost"
      >
        {text.leave}
      </Button>
    </section>
  );
}

export function Ranking(): ReactElement {
  const { data: account } = useQuery(accountQuery);
  return (
    <ProfileFrame>
      {account?.isRanked && <Week />}
      {account && !account.isRanked && <Invitation nickname={account.nickname} />}
      {account === null && <p className="rounded-md bg-card p-6">{t().ranking.guest}</p>}
    </ProfileFrame>
  );
}
