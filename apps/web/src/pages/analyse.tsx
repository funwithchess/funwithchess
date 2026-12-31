import { isPlayerNotFound, usernameSchema } from "@chess/coach";
import { Button } from "@chess/ui/components/button";
import { Dialog } from "@chess/ui/components/dialog";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { useState } from "react";
import { t } from "../i18n/language.ts";
import { pasted, readPasted } from "../lib/analysis.ts";
import { useStore } from "../lib/store.ts";
import { GameRow } from "../parts/game-row.tsx";
import { Layout } from "../parts/layout.tsx";
import { COUNT, gamesOf } from "./games.ts";

const FIELD =
  "rounded-md border-2 border-border bg-card px-4 font-normal focus:border-foreground focus:outline-none aria-invalid:border-destructive";

function Paste(): ReactElement {
  const text = t().analyse;
  const navigate = useNavigate();
  const [isOpen, setOpen] = useState(false);
  const [isWrong, setWrong] = useState(false);
  const close = (): void => {
    setOpen(false);
    setWrong(false);
  };
  return (
    <>
      <Button
        onClick={() => {
          setOpen(true);
        }}
        variant="outline"
      >
        {text.paste}
      </Button>
      <Dialog onClose={close} open={isOpen} title={text.paste}>
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            const pasteText = new FormData(event.currentTarget).get("pgn");
            const pgn = typeof pasteText === "string" ? pasteText : "";
            if (!readPasted(pgn)) {
              setWrong(true);
              return;
            }
            const id = `pasted-${Date.now()}`;
            pasted.set({ id, pgn });
            void navigate({ params: { id }, to: "/app/analysis/$id" });
          }}
        >
          <label className="grid gap-2 font-semibold">
            {text.pasteLabel}
            <textarea
              aria-describedby="pgn-help"
              aria-invalid={isWrong}
              className={`min-h-44 py-3 ${FIELD}`}
              name="pgn"
              placeholder="1. e4 e5 2. Nf3 Nc6"
              spellCheck={false}
            />
          </label>
          {isWrong ? (
            <p className="text-destructive" id="pgn-help" role="alert">
              {text.pasteWrong}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground" id="pgn-help">
              {text.pasteHelp}
            </p>
          )}
          <Button type="submit">{text.start}</Button>
        </form>
      </Dialog>
    </>
  );
}

function Games({ isMine, player }: { isMine: boolean; player: string }): ReactElement {
  const text = t().analyse;
  const { data: games, error, isPending } = useQuery(gamesOf(player));
  const [now] = useState(Date.now);
  const [shown, setShown] = useState(COUNT);
  if (isPending) {
    return <p role="status">{text.searching(player)}</p>;
  }
  if (!games) {
    return (
      <p className="rounded-md bg-card p-4" role="alert">
        {isPlayerNotFound(error) ? text.unknownPlayer(player) : t().common.chessComSilent}
      </p>
    );
  }
  return (
    <section className="@container grid gap-2">
      <h2 className="mb-1">{isMine ? text.yourGames : text.theirGames(player)}</h2>
      {games.slice(0, shown).map((game) => (
        <GameRow
          game={game}
          key={game.id}
          now={now}
          opens="analysis"
          player={isMine ? undefined : player}
        />
      ))}
      {games.length === 0 && (
        <p className="rounded-md bg-card p-4 text-muted-foreground">{t().common.noRecentGames}</p>
      )}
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
  );
}

export function AnalysePage(): ReactElement {
  const navigate = useNavigate();
  const { username } = useStore();
  const { player: asked } = useSearch({ from: "/app/analysis/" });
  const text = t().analyse;
  const [isWrong, setWrong] = useState(false);
  const player = asked ?? username;
  const isMine = player?.toLowerCase() === username?.toLowerCase();
  return (
    <Layout>
      <div className="grid w-full max-w-200 animate-rise content-start gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[32px]/9">{text.title}</h1>
            <p className="mt-2 text-lg text-muted-foreground">{text.text}</p>
          </div>
          {/* Outside the search form: what is sent from the dialog would reach it too. */}
          <Paste />
        </div>
        <form
          className="flex flex-wrap items-end gap-3"
          key={player}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            const typed = usernameSchema.safeParse(new FormData(event.currentTarget).get("player"));
            setWrong(!typed.success);
            if (typed.success) {
              void navigate({ search: { player: typed.data }, to: "/app/analysis" });
            }
          }}
        >
          <label className="grid flex-1 basis-60 gap-2 font-semibold">
            {text.player}
            <input
              aria-describedby={isWrong ? "player-error" : undefined}
              aria-invalid={isWrong}
              autoCapitalize="none"
              autoComplete="off"
              className={`min-h-13 text-lg ${FIELD}`}
              defaultValue={player ?? ""}
              name="player"
              spellCheck={false}
            />
          </label>
          <Button type="submit">{text.search}</Button>
        </form>
        {isWrong && (
          <p className="text-destructive" id="player-error" role="alert">
            {t().common.usernameRule}
          </p>
        )}
        {player && <Games isMine={isMine} key={`games-${player}`} player={player} />}
      </div>
    </Layout>
  );
}
