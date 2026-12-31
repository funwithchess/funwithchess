import type { PlayedGame } from "@chess/coach";
import { cn } from "cn";
import type { ReactElement, ReactNode } from "react";
import { t } from "../i18n/language.ts";
import { PACE_DAYS, paceOf, weekOf } from "../lib/pace.ts";
import { useStore } from "../lib/store.ts";
import { timeName, weekdays } from "../lib/words.ts";

function Tile({
  children,
  className,
  name,
}: {
  children: ReactNode;
  className?: string;
  name: string;
}): ReactElement {
  return (
    <div className={cn("flex min-h-31 flex-col justify-between rounded-lg bg-card p-4", className)}>
      <h3 className="text-sm font-semibold text-muted-foreground">{name}</h3>
      {children}
    </div>
  );
}

/** One thin line and the latest point. The numbers beside it say the rest. */
function Trend({ ratings }: { ratings: Array<number> }): ReactElement {
  const [low, high] = [Math.min(...ratings), Math.max(...ratings)];
  const place = (rating: number): number => 34 - ((rating - low) / Math.max(1, high - low)) * 28;
  const last = ratings.length - 1;
  const points = ratings.map((rating, i) => `${(i / last) * 100},${place(rating)}`).join(" ");
  return (
    <div aria-hidden className="relative mr-1.5 h-10 min-w-16 flex-1">
      <svg className="size-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 40">
        <polyline
          className="stroke-track"
          fill="none"
          points={points}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span
        className="absolute left-full size-2.5 -translate-1/2 rounded-full bg-primary ring-2 ring-card"
        style={{ top: `${(place(ratings[last] ?? low) / 40) * 100}%` }}
      />
    </div>
  );
}

function Rating({ games, now }: { games: Array<PlayedGame>; now: number }): ReactElement {
  const text = t().pace;
  const pace = paceOf(games, now);
  if (!pace) {
    return (
      <Tile className="col-span-2 @xl:col-span-1" name={text.rating}>
        <p>{text.ratingEmpty}</p>
      </Tile>
    );
  }
  const { change, isBest, rating, ratings, timeClass } = pace;
  return (
    <Tile
      className="col-span-2 @xl:col-span-1"
      name={text.ratingIn(timeName(timeClass), PACE_DAYS)}
    >
      <div className="flex items-center gap-4">
        <b className="text-[32px]/9">{rating}</b>
        <Trend ratings={ratings} />
      </div>
      <p className="text-sm">
        <b className={change > 0 ? "text-success-text" : "text-muted-foreground"}>
          {change > 0 ? "▲ " : ""}
          {change < 0 ? "▼ " : ""}
          {text.points(Math.abs(change))}
        </b>
        {isBest && text.best}
      </p>
    </Tile>
  );
}

function Week({ games, now }: { games: Array<PlayedGame>; now: number }): ReactElement {
  const text = t().pace;
  const week = weekOf(games, now);
  const count = week.filter(Boolean).length;
  return (
    <Tile name={text.week}>
      <p>
        <b className="text-[32px]/9">{count}</b> {text.days(count)}
      </p>
      <ul aria-label={text.daysPlayed} className="flex gap-1">
        {weekdays().map(({ letter, name }, i) => (
          <li
            className={cn(
              "grid h-6 max-w-6 flex-1 place-items-center rounded-sm text-xs font-semibold",
              week[i] ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground",
            )}
            key={name}
          >
            <span aria-hidden>{letter}</span>
            <span className="sr-only">
              {name}
              {week[i] ? `, ${text.played}` : ""}
            </span>
          </li>
        ))}
      </ul>
    </Tile>
  );
}

function Remembered(): ReactElement {
  const text = t().pace;
  const { lessons } = useStore();
  const count = lessons.filter(({ recall }) => recall.step > 0).length;
  return (
    <Tile name={text.remembered}>
      <p>
        <b className="text-[32px]/9">{count}</b>
        {lessons.length > 0 && ` ${text.of(lessons.length)}`}
      </p>
      <p className="text-sm text-muted-foreground">
        {lessons.length > 0 ? text.fromYourGames : text.firstBelow}
      </p>
    </Tile>
  );
}

/** Three small truths about the person's chess. Nothing here can be lost by staying away. */
export function PaceTiles(props: { games: Array<PlayedGame>; now: number }): ReactElement {
  return (
    <section aria-label={t().pace.label} className="@container">
      <div className="grid grid-cols-2 gap-2 @xl:grid-cols-3">
        <Rating {...props} />
        <Week {...props} />
        <Remembered />
      </div>
    </section>
  );
}
