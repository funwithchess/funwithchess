import { Piece } from "@chess/ui/components/drawing";
import { queryOptions } from "@tanstack/react-query";
import { cn } from "cn";
import type { ReactElement } from "react";
import { t } from "../i18n/language.ts";
import { api } from "../lib/api.ts";

/** Often enough to see people move while the page is open. */
const REFRESH = 300_000;

export type Scope = "all" | "similar";

export const rankingQuery = (scope: Scope) =>
  queryOptions({
    queryFn: async () => (await api?.ranking.week.query({ scope })) ?? [],
    queryKey: ["ranking", scope],
    refetchInterval: REFRESH,
  });

type Placed = NonNullable<
  Awaited<ReturnType<NonNullable<typeof api>["ranking"]["week"]["query"]>>
>[number];

function Move({ moved }: { moved: number | null }): ReactElement {
  if (moved === null) {
    return <span className="text-xs font-semibold text-muted-foreground">{t().ranking.new}</span>;
  }
  if (moved === 0) {
    return (
      <span className="text-muted-foreground">
        <span aria-hidden>=</span>
        <span className="sr-only">{t().ranking.same}</span>
      </span>
    );
  }
  const isUp = moved > 0;
  return (
    <span
      className={cn(
        "font-semibold whitespace-nowrap",
        isUp ? "text-success-text" : "text-muted-foreground",
      )}
    >
      <span className="sr-only">{isUp ? t().ranking.up : t().ranking.down} </span>
      <span aria-hidden>{isUp ? "▲" : "▼"}</span> {Math.abs(moved)}
    </span>
  );
}

/** One person of the ranking: the place, how it moved since yesterday, and the count. */
export function RankRow({
  isSmall = false,
  row: { isYou, moved, nickname, piece, place, remembered, rememberedToday },
}: {
  isSmall?: boolean;
  row: Placed;
}): ReactElement {
  return (
    <li
      className={cn(
        "flex items-center gap-3 rounded-md",
        isSmall ? "min-h-11 px-2" : "min-h-16 px-4",
        isYou && "bg-secondary inset-ring-2 inset-ring-border",
        !isYou && !isSmall && "bg-card",
      )}
    >
      <span className="w-5 text-right text-muted-foreground">{place}</span>
      <span className="w-9 text-center text-sm">
        <Move moved={moved} />
      </span>
      <Piece
        className={cn("flex-none rounded-md dark:bg-board-light", isSmall ? "size-7" : "size-10")}
        color="b"
        type={piece}
      />
      <span className="min-w-0 flex-1">
        <b className="block truncate">
          {nickname}
          {isYou && ` ${t().ranking.you}`}
        </b>
        {!isSmall && rememberedToday > 0 && (
          <span className="block text-sm text-success-text">
            {t().ranking.today(rememberedToday)}
          </span>
        )}
      </span>
      <b className={isSmall ? undefined : "text-xl"}>{remembered}</b>
    </li>
  );
}
