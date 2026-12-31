import { BoardPicture } from "@chess/ui/components/board-picture";
import { Button } from "@chess/ui/components/button";
import type { Language } from "@chess/coach";
import type { ReactElement } from "react";
import type { LandingText } from "./text/pt.ts";

const AFTER_THE_MISTAKE = "r1bqk2r/pppp1pp1/2n2n1p/2b1p1N1/2B1P3/3P4/PPP2PPP/RNBQK2R";

/** A plain form: it works before the scripts arrive, and without them. */
function Start({
  language,
  text,
}: {
  language: Language;
  text: LandingText["hero"];
}): ReactElement {
  return (
    <form action="/app" className="mt-6 grid max-w-120 gap-3" id="start" method="get">
      <input name="language" type="hidden" value={language} />
      <label className="grid gap-2 font-semibold">
        {text.label}
        <input
          autoCapitalize="none"
          autoComplete="username"
          className="min-h-14 rounded-md border-2 border-foreground bg-card px-4 text-lg font-normal"
          name="username"
          pattern="\s*[A-Za-z0-9_\-]{3,25}\s*"
          placeholder={text.example}
          required
          spellCheck={false}
          title={text.rule}
        />
      </label>
      <Button type="submit">{text.button}</Button>
      <p className="text-center text-sm text-muted-foreground">{text.note}</p>
    </form>
  );
}

export function Hero({
  className,
  language,
  text,
}: {
  className: string;
  language: Language;
  text: LandingText["hero"];
}): ReactElement {
  return (
    <div className={`${className} grid items-center gap-10 pt-4 pb-16 md:grid-cols-2 md:gap-24`}>
      <div>
        <h1 className="text-[40px]/11 md:text-[56px]/15">{text.title}</h1>
        <p className="mt-3 text-lg text-muted-foreground">{text.text}</p>
        <Start language={language} text={text} />
      </div>
      <BoardPicture
        fen={AFTER_THE_MISTAKE}
        label={text.board}
        marks={{ h6: "risk", h7: "risk" }}
        mistake="h6"
        side="b"
      />
    </div>
  );
}
