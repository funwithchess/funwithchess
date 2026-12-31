import type { Language } from "@chess/coach";
import brazil from "flag-icons/flags/4x3/br.svg";
import unitedStates from "flag-icons/flags/4x3/us.svg";
import type { ReactElement } from "react";
import { useEffect, useRef } from "react";
import type { SitePage } from "../i18n/site.ts";
import { LANGUAGE_KEY, SITE, SITE_LANGUAGES } from "../i18n/site.ts";
import spain from "./spain.svg";

/** Spain without the coat of arms: that drawing weighs 80 kB and is a blur at this size. */
const FLAGS: Record<Language, string> = { en: unitedStates, es: spain, "pt-BR": brazil };

/** The app opens in the language chosen here. The link works even if this cannot be kept. */
function remember(language: Language): void {
  try {
    localStorage.setItem(LANGUAGE_KEY, JSON.stringify(language));
  } catch (error) {
    console.error("The language was not kept", error);
  }
}

function Flag({ language }: { language: Language }): ReactElement {
  return (
    <img
      alt=""
      className="h-4.5 w-6 shrink-0 rounded-[3px]"
      height={18}
      src={FLAGS[language]}
      width={24}
    />
  );
}

const ITEM =
  "flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-md px-3 hover:bg-secondary aria-[current]:font-bold";

type LanguageMenuProps = { label: string; language: Language } & (
  | { onChoose: (language: Language) => void }
  | { page: SitePage }
);

/** A public page has an address for each language, so its choices are links and need no scripts. */
export function LanguageMenu({ label, language, ...target }: LanguageMenuProps): ReactElement {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const closeOutside = (event: PointerEvent): void => {
      if (menu.current && !event.composedPath().includes(menu.current)) {
        menu.current.open = false;
      }
    };
    const closeWithKey = ({ key }: KeyboardEvent): void => {
      if (key === "Escape" && menu.current?.open) {
        menu.current.open = false;
        menu.current.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeWithKey);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeWithKey);
    };
  }, []);
  return (
    <details
      className="group relative"
      onBlur={({ currentTarget, relatedTarget }) => {
        if (relatedTarget && !currentTarget.contains(relatedTarget)) {
          currentTarget.open = false;
        }
      }}
      ref={menu}
    >
      <summary
        aria-label={`${label}: ${SITE[language].name}`}
        className="flex h-11 cursor-pointer list-none items-center gap-1.5 rounded-md px-1.5 hover:bg-secondary sm:px-2 [&::-webkit-details-marker]:hidden"
        title={label}
      >
        <Flag language={language} />
        {"onChoose" in target && <b>{SITE[language].name}</b>}
        <svg
          aria-hidden
          className="transition-transform group-open:rotate-180 motion-reduce:transition-none"
          fill="none"
          height={10}
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          viewBox="0 0 10 10"
          width={10}
        >
          <path d="m1.5 3.5 3.5 3.5 3.5-3.5" />
        </svg>
      </summary>
      <nav
        aria-label={label}
        className="absolute top-full right-0 z-10 mt-1 grid min-w-44 rounded-lg border border-border bg-card p-1.5 shadow-lg"
      >
        {SITE_LANGUAGES.map((id) =>
          "page" in target ? (
            <a
              aria-current={id === language ? "page" : undefined}
              className={ITEM}
              href={SITE[id][target.page]}
              hrefLang={id}
              key={id}
              lang={id}
              onClick={() => {
                remember(id);
              }}
            >
              <Flag language={id} />
              {SITE[id].name}
            </a>
          ) : (
            <button
              aria-current={id === language ? "true" : undefined}
              className={ITEM}
              key={id}
              lang={id}
              onClick={() => {
                if (menu.current) {
                  menu.current.open = false;
                }
                target.onChoose(id);
              }}
              type="button"
            >
              <Flag language={id} />
              {SITE[id].name}
            </button>
          ),
        )}
      </nav>
    </details>
  );
}
