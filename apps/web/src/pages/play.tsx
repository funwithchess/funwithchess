import type { Color, Engine, Level, Result } from "@chess/coach";
import { chooseMove, describeMove, LEVELS, OPPONENT_LIMITS, topicText } from "@chess/coach";
import type { Mark } from "@chess/ui/components/board";
import { Board } from "@chess/ui/components/board";
import { Button, buttonVariants } from "@chess/ui/components/button";
import { Dialog } from "@chess/ui/components/dialog";
import { Coach } from "@chess/ui/components/drawing";
import { Link, useSearch } from "@tanstack/react-router";
import type { ReactElement, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { currentLanguage, t } from "../i18n/language.ts";
import { complete, targetsFrom } from "../lib/attempt.ts";
import type { CoachInfo } from "../lib/coaches.ts";
import { COACHES } from "../lib/coaches.ts";
import { loadEngine } from "../lib/engine.ts";
import type { Table } from "../lib/play.ts";
import { newTable, replay, resultOf, table, tableId } from "../lib/play.ts";
import { Turn } from "../parts/board-frame.tsx";
import { Layout } from "../parts/layout.tsx";
import { PageState } from "../parts/page-state.tsx";

/** An answer at once feels like a machine, and hides which piece moved. */
const THINKS_FOR = 700;

const OPTION =
  "flex cursor-pointer items-center gap-3 max-sm:gap-2 rounded-md border-2 border-transparent bg-card p-3 max-sm:px-1.5 font-semibold hover:border-border has-checked:border-foreground has-focus-visible:outline-3 has-focus-visible:outline-offset-3";

const COLORS: Array<Color> = ["w", "b"];

function Option({
  children,
  isChosen,
  name,
  onChoose,
}: {
  children: ReactNode;
  isChosen: boolean;
  name: string;
  onChoose: () => void;
}): ReactElement {
  return (
    <label className={OPTION}>
      <input checked={isChosen} className="sr-only" name={name} onChange={onChoose} type="radio" />
      {children}
    </label>
  );
}

function Choose(): ReactElement {
  const text = t().play;
  const { coach: asked } = useSearch({ from: "/app/play" });
  const [coach, setCoach] = useState(
    () => (COACHES.find(({ drawing }) => drawing === asked) ?? COACHES[0])?.drawing ?? "lasker",
  );
  const [level, setLevel] = useState<Level>("easy");
  const [color, setColor] = useState<Color>("w");
  return (
    <form
      className="grid w-full max-w-160 animate-rise content-start gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        table.set(newTable(coach, level, color));
      }}
    >
      <div>
        <h1 className="text-[32px]/9">{text.title}</h1>
        <p className="mt-2 text-lg text-muted-foreground">{text.text}</p>
      </div>
      <fieldset className="grid grid-cols-2 gap-2">
        <legend className="mb-2 font-bold">{text.coach}</legend>
        {COACHES.map(({ drawing, name }) => (
          <Option
            isChosen={coach === drawing}
            key={drawing}
            name="coach"
            onChoose={() => {
              setCoach(drawing);
            }}
          >
            <Coach className="size-14 max-sm:size-11" name={drawing} />
            {name}
          </Option>
        ))}
      </fieldset>
      <fieldset className="grid grid-cols-3 gap-2">
        <legend className="mb-2 font-bold">{text.game}</legend>
        {LEVELS.map((id) => (
          <Option
            isChosen={level === id}
            key={id}
            name="level"
            onChoose={() => {
              setLevel(id);
            }}
          >
            {text.levels[id]}
          </Option>
        ))}
      </fieldset>
      <fieldset className="grid grid-cols-2 gap-2">
        <legend className="mb-2 font-bold">{text.pieces}</legend>
        {COLORS.map((id) => (
          <Option
            isChosen={color === id}
            key={id}
            name="color"
            onChoose={() => {
              setColor(id);
            }}
          >
            {t().board.sides[id]}
          </Option>
        ))}
      </fieldset>
      <Button type="submit">{text.start}</Button>
      <p className="text-sm text-muted-foreground">{text.disclaimer}</p>
    </form>
  );
}

/** Answers for the coach whenever it is the coach's turn. */
function useCoachMove(current: Table, fen: string, isWaiting: boolean): [boolean, () => void] {
  const engine = useRef<Promise<Engine> | null>(null);
  const [hasFailed, setFailed] = useState(false);
  useEffect(
    () => () => {
      void engine.current?.then(
        (loaded) => {
          loaded.close();
        },
        () => null,
      );
      engine.current = null;
    },
    [],
  );
  useEffect(() => {
    if (!isWaiting || hasFailed) {
      return;
    }
    let isStale = false;
    const answer = async (): Promise<void> => {
      engine.current ??= loadEngine(1);
      const loaded = await engine.current;
      const [lines] = await Promise.all([
        loaded.analyse(fen, OPPONENT_LIMITS),
        new Promise((resolve) => {
          setTimeout(resolve, THINKS_FOR);
        }),
      ]);
      const move = chooseMove(lines, current.level, Math.random);
      if (!move) {
        throw new Error("The engine found no move");
      }
      if (!isStale) {
        table.set({ ...current, moves: [...current.moves, move] });
      }
    };
    answer().catch((error: unknown) => {
      if (!isStale) {
        console.error("The coach could not move", error);
        engine.current = null;
        setFailed(true);
      }
    });
    return () => {
      isStale = true;
    };
  }, [current, fen, hasFailed, isWaiting]);
  return [
    hasFailed,
    () => {
      setFailed(false);
    },
  ];
}

function Resign({ onResign }: { onResign: () => void }): ReactElement {
  const text = t().play;
  const [isAsking, setAsking] = useState(false);
  const close = (): void => {
    setAsking(false);
  };
  return (
    <>
      <Button
        className="self-start px-3"
        onClick={() => {
          setAsking(true);
        }}
        variant="ghost"
      >
        {text.resign}
      </Button>
      <Dialog onClose={close} open={isAsking} title={text.resignTitle}>
        <p>{text.resignText}</p>
        <Button onClick={close}>{text.keepPlaying}</Button>
        <Button onClick={onResign} variant="outline">
          {text.resign}
        </Button>
      </Dialog>
    </>
  );
}

function Ending({ current, result }: { current: Table; result: Result }): ReactElement {
  const { text, title } = t().play.endings[result];
  return (
    <div className="grid animate-rise gap-3" role="status">
      <h1 className="text-[28px]/9">{title}</h1>
      <p>{text}</p>
      {current.moves.length > 0 && (
        <Link className={buttonVariants()} params={{ id: tableId(current) }} to="/app/game/$id">
          {t().play.review}
        </Link>
      )}
      <Button
        onClick={() => {
          table.set(null);
        }}
        variant="outline"
      >
        {t().play.again}
      </Button>
    </div>
  );
}

function lastMove(moves: Array<string>): Partial<Record<string, Mark>> {
  const last = moves.at(-1);
  return last ? { [last.slice(0, 2)]: "last", [last.slice(2, 4)]: "last" } : {};
}

function toldMove(current: Table): string | null {
  const last = current.moves.at(-1);
  return last
    ? describeMove(
        replay({ ...current, moves: current.moves.slice(0, -1) }).fen(),
        last,
        currentLanguage(),
        "coach",
      )
    : null;
}

function Playing({ coach, current }: { coach: CoachInfo; current: Table }): ReactElement {
  const text = t().play;
  const chess = replay(current);
  const fen = chess.fen();
  const result = resultOf(current, chess);
  const isMine = !result && chess.turn() === current.color;
  const [hasFailed, retry] = useCoachMove(current, fen, !result && !isMine);
  const told = toldMove(current);
  const [topic = "threats"] = coach.topics;
  if (hasFailed) {
    return (
      <PageState isError scene="erro-jogar" text={text.failedText} title={text.failedTitle}>
        <Button onClick={retry}>{text.failedAction}</Button>
      </PageState>
    );
  }
  const move = (from: string, to: string): void => {
    table.set({ ...current, moves: [...current.moves, complete(fen, from + to)] });
  };
  return (
    <div className="grid w-full max-w-260 animate-rise content-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="mx-auto grid w-full gap-2 max-w-[min(100%,calc(100dvh-280px))] min-w-72 lg:max-w-[calc(100dvh-128px)]">
        {!result && <Turn fen={fen} you={current.color} />}
        <Board
          className="w-full"
          fen={fen}
          marks={lastMove(current.moves)}
          onMove={move}
          side={current.color}
          targetsFrom={isMine ? (square) => targetsFrom(fen, square) : undefined}
        />
      </div>
      <aside className="flex flex-col gap-4">
        {result ? (
          <Ending current={current} result={result} />
        ) : (
          <div aria-live="polite">
            <h1 className="text-[28px]/9">{isMine ? text.yourTurn : text.thinking(coach.name)}</h1>
            <p className="min-h-6 text-muted-foreground">
              {isMine && told && `${coach.name} ${told}.`}
              {isMine && chess.isCheck() && ` ${text.check}`}
            </p>
          </div>
        )}
        {!result && (
          <>
            <div className="flex items-center gap-4 rounded-lg bg-card p-4">
              <Coach className="size-18" name={coach.drawing} />
              <p>{topicText(topic, currentLanguage()).question}</p>
            </div>
            <p className="text-sm text-muted-foreground">{text.noScore}</p>
            <Resign
              onResign={() => {
                table.set({ ...current, hasResigned: true });
              }}
            />
          </>
        )}
        <p className="text-sm text-muted-foreground">{t().coaches.fictional(coach.inspiredBy)}</p>
      </aside>
    </div>
  );
}

export function Play(): ReactElement {
  const current = table.use();
  const coach = COACHES.find(({ drawing }) => drawing === current?.coach);
  return (
    <Layout>
      {current && coach ? (
        <Playing coach={coach} current={current} key={current.startedAt} />
      ) : (
        <Choose />
      )}
    </Layout>
  );
}
