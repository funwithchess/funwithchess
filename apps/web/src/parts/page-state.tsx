import { KnightTour } from "@chess/ui/components/knight-tour";
import type { SceneName } from "@chess/ui/components/drawing";
import { Scene } from "@chess/ui/components/drawing";
import type { ReactElement, ReactNode } from "react";
import { useEffect, useState } from "react";
import { t } from "../i18n/language.ts";

const SLOW_AFTER = 8000;
const FRAME =
  "grid max-w-130 animate-rise place-content-center justify-items-center gap-2 text-center";

/** One scene, one title, one sentence and at most two buttons. */
export function PageState({
  children,
  isError = false,
  scene,
  text,
  title,
}: {
  children?: ReactNode;
  isError?: boolean;
  scene: SceneName;
  text: string;
  title: string;
}): ReactElement {
  return (
    <div className={FRAME} role={isError ? "alert" : undefined}>
      <Scene className="mb-4 size-42 md:size-50" name={scene} />
      <h1 className="text-[26px]/8 md:text-[32px]/9">{title}</h1>
      <p className="text-lg text-muted-foreground">{text}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}

/** After eight seconds it admits the delay and offers another way. */
export function Loading({
  children,
  text,
  title,
}: {
  children?: ReactNode;
  text: string;
  title: string;
}): ReactElement {
  const [isSlow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => {
      setSlow(true);
    }, SLOW_AFTER);
    return () => {
      clearTimeout(timer);
    };
  }, []);
  return (
    <div className={FRAME}>
      <KnightTour />
      <div className="mt-5" role="status">
        <h1 className="text-[26px]/8 md:text-[32px]/9">{title}</h1>
        <p className="mt-2 text-lg text-muted-foreground">{isSlow ? t().common.slow : text}</p>
      </div>
      <div className="mt-5 min-h-14">{isSlow && children}</div>
    </div>
  );
}
