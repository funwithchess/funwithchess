import { Button, buttonVariants } from "@chess/ui/components/button";
import { Icon, Piece } from "@chess/ui/components/drawing";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { ReactElement, ReactNode } from "react";
import { t } from "../i18n/language.ts";
import { accountQuery } from "../lib/account.ts";
import { api } from "../lib/api.ts";
import { Layout } from "./layout.tsx";

const TAB =
  "flex min-h-11 items-center gap-2 rounded-md bg-card px-4 font-semibold hover:inset-ring-2 hover:inset-ring-foreground aria-[current=page]:bg-foreground aria-[current=page]:text-background";

function Nickname(): ReactElement {
  const text = t().profile;
  const client = useQueryClient();
  const { data: account } = useQuery(accountQuery);
  const rename = useMutation({
    mutationFn: async () => api?.account.rename.mutate(),
    onSuccess: () => client.invalidateQueries({ queryKey: accountQuery.queryKey }),
  });
  if (!account) {
    return (
      <>
        <Icon className="size-24 rounded-lg bg-secondary p-3" name="perfil" />
        <div className="min-w-0 flex-1 basis-52">
          <h1 className="text-[32px]/9">{text.guestTitle}</h1>
          <p className="text-muted-foreground">{text.guestText}</p>
        </div>
        {api && (
          <Link className={buttonVariants()} to="/app/sign-in">
            {text.enter}
          </Link>
        )}
      </>
    );
  }
  return (
    <>
      <Piece
        className="size-24 rounded-lg bg-secondary p-3 dark:bg-board-light"
        color="b"
        type={account.piece}
      />
      <div className="min-w-0 flex-1 basis-52" role="status">
        <h1 className="text-[32px]/9">{account.nickname}</h1>
        <p className="text-muted-foreground">
          {rename.isError ? text.renameFailed : text.anonymous}
        </p>
      </div>
      <Button
        disabled={rename.isPending}
        onClick={() => {
          rename.mutate();
        }}
        variant="outline"
      >
        {text.change}
      </Button>
    </>
  );
}

/** The top of the profile and of the ranking, which are two sides of the same page. */
export function ProfileFrame({ children }: { children: ReactNode }): ReactElement {
  return (
    <Layout>
      <div className="grid w-full max-w-200 animate-rise content-start gap-6">
        <header className="flex flex-wrap items-center gap-4">
          <Nickname />
        </header>
        {api && (
          <nav aria-label={t().menu.profile} className="flex gap-2">
            <Link className={TAB} to="/app/profile">
              {t().menu.profile}
            </Link>
            <Link className={TAB} to="/app/ranking">
              {t().ranking.name}
            </Link>
          </nav>
        )}
        {children}
      </div>
    </Layout>
  );
}
