import type { Language } from "@chess/coach";
import { writeLesson } from "@chess/coach";
import { Button } from "@chess/ui/components/button";
import { Dialog } from "@chess/ui/components/dialog";
import type { IconName } from "@chess/ui/components/drawing";
import { Icon } from "@chess/ui/components/drawing";
import { Switch } from "@chess/ui/components/switch";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { cn } from "cn";
import type { ReactElement, ReactNode } from "react";
import { useState } from "react";
import { SITE } from "../i18n/site.ts";
import { chooseLanguage, currentLanguage, t } from "../i18n/language.ts";
import { accountQuery, deleteAccount, signOut } from "../lib/account.ts";
import { isLearned } from "../lib/lessons.ts";
import { useRankedChoice, useRating } from "../lib/ranked.ts";
import { store, useStore } from "../lib/store.ts";
import type { Theme } from "../lib/theme.ts";
import { theme } from "../lib/theme.ts";
import { api } from "../lib/api.ts";
import { Feedback } from "../parts/feedback.tsx";
import { LanguageMenu } from "../parts/language-menu.tsx";
import { ProfileFrame } from "../parts/profile-head.tsx";
import { Year } from "../parts/year.tsx";

const ROW = "flex min-h-20 flex-wrap items-center gap-x-4 gap-y-2 rounded-md bg-card px-4 py-3";

function Row({
  children,
  icon,
  text,
  title,
}: {
  children?: ReactNode;
  icon: ReactElement;
  text: string;
  title: string;
}): ReactElement {
  return (
    <div className={ROW}>
      {icon}
      <div className="min-w-0 flex-1 basis-44">
        <b>{title}</b>
        <p className="wrap-anywhere text-muted-foreground">{text}</p>
      </div>
      {children}
    </div>
  );
}

function PlayedDays(): ReactElement | null {
  const { username } = useStore();
  return username ? (
    <section className="grid min-w-0 gap-2">
      <h2 className="mb-1">{t().profile.year}</h2>
      <Year key={username} username={username} />
    </section>
  ) : null;
}

function Known(): ReactElement {
  const learned = useStore().lessons.filter(isLearned);
  return (
    <section className="grid gap-2">
      <h2 className="mb-1">{t().profile.known}</h2>
      {learned.map(({ id, moment, recall }) => (
        <Link
          className={`${ROW} hover:inset-ring-2 hover:inset-ring-foreground`}
          key={id}
          params={{ id }}
          to="/app/lesson/$id"
        >
          <Icon className="size-9" name="acerto" />
          <span className="min-w-0 flex-1">
            <b className="block">{writeLesson(moment, currentLanguage()).title}</b>
            <span className="block text-muted-foreground">{t().profile.inARow(recall.step)}</span>
          </span>
        </Link>
      ))}
      {learned.length === 0 && (
        <p className="rounded-md bg-card p-4 text-muted-foreground">{t().profile.knownEmpty}</p>
      )}
    </section>
  );
}

const THEMES: Array<{ icon: IconName; id: Theme }> = [
  { icon: "automatico", id: "auto" },
  { icon: "claro", id: "light" },
  { icon: "escuro", id: "dark" },
];

function Appearance(): ReactElement {
  const chosen = theme.use();
  return (
    <section>
      <h2 className="mb-3" id="appearance">
        {t().profile.appearance}
      </h2>
      <div aria-labelledby="appearance" className="grid grid-cols-3 gap-2" role="radiogroup">
        {THEMES.map(({ icon, id }) => (
          <label
            className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-md border-2 border-transparent bg-card px-2 font-semibold hover:border-border has-checked:border-foreground has-focus-visible:outline-3 has-focus-visible:outline-offset-3"
            key={id}
          >
            <input
              checked={chosen === id}
              className="sr-only"
              name="theme"
              onChange={() => {
                theme.choose(id);
              }}
              type="radio"
            />
            <Icon className={cn("size-9", chosen === id && "drawing-active")} name={icon} />
            {t().profile.themes[id]}
          </label>
        ))}
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{t().profile.appearanceHelp}</p>
    </section>
  );
}

async function speak(language: Language): Promise<void> {
  await chooseLanguage(language);
  // The page was drawn again, so the keyboard would lose its place.
  requestAnimationFrame(() => {
    document.querySelector<HTMLElement>("#language summary")?.focus();
  });
}

function LanguageChoice(): ReactElement {
  return (
    <section className={`${ROW} justify-between`} id="language">
      <h2 className="text-base">{t().language}</h2>
      <LanguageMenu
        label={t().language}
        language={currentLanguage()}
        onChoose={(language) => void speak(language)}
      />
    </section>
  );
}

/** Not the Chess.com logo: showing it needs their permission. */
function LinkMark(): ReactElement {
  return (
    <span className="grid size-10 place-items-center rounded-md bg-secondary text-muted-foreground">
      <svg
        aria-hidden
        fill="none"
        height={22}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        viewBox="0 0 24 24"
        width={22}
      >
        <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
        <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
      </svg>
    </span>
  );
}

function ChessCom(): ReactElement {
  const navigate = useNavigate();
  const { username } = useStore();
  const rating = useRating();
  const { change, choose, lastRating, noPlayer } = t().profile;
  const text = username && rating !== null ? lastRating(username, rating) : username;
  return (
    <Row icon={<LinkMark />} text={text ?? noPlayer} title="Chess.com">
      <Button
        onClick={() => {
          store.forgetPlayer();
          void navigate({ to: "/app" });
        }}
        variant="outline"
      >
        {username ? change : choose}
      </Button>
    </Row>
  );
}

function RankingChoice({ isRanked }: { isRanked: boolean }): ReactElement {
  const choice = useRankedChoice();
  return (
    <Row
      icon={<Icon className="size-10" name="trofeu" />}
      text={choice.isError ? t().ranking.choiceFailed : t().ranking.choiceText}
      title={t().ranking.choice}
    >
      <Switch
        isDisabled={choice.isPending}
        isOn={isRanked}
        label={t().ranking.choice}
        onChange={(isOn) => {
          choice.mutate(isOn);
        }}
      />
    </Row>
  );
}

function DeleteAccount(): ReactElement {
  const client = useQueryClient();
  const text = t().account;
  const [isAsking, setAsking] = useState(false);
  const erase = useMutation({ mutationFn: () => deleteAccount(client) });
  return (
    <>
      <Button
        className="justify-self-start px-3"
        onClick={() => {
          setAsking(true);
        }}
        variant="ghost"
      >
        {text.delete}
      </Button>
      <Dialog
        onClose={() => {
          setAsking(false);
        }}
        open={isAsking}
        title={text.deleteTitle}
      >
        <p>{text.deleteText}</p>
        {erase.isError && (
          <p className="text-destructive" role="alert">
            {text.deleteFailed}
          </p>
        )}
        <Button
          onClick={() => {
            setAsking(false);
          }}
          variant="outline"
        >
          {text.keep}
        </Button>
        <Button
          className="text-destructive"
          disabled={erase.isPending}
          onClick={() => {
            erase.mutate();
          }}
          variant="ghost"
        >
          {text.deleteAll}
        </Button>
      </Dialog>
    </>
  );
}

export function Profile(): ReactElement {
  const client = useQueryClient();
  const { data: account } = useQuery(accountQuery);
  const text = t().account;
  const site = SITE[currentLanguage()];
  const leave = useMutation({ mutationFn: () => signOut(client) });
  return (
    <ProfileFrame>
      <PlayedDays />
      <Known />
      <Appearance />
      <LanguageChoice />
      <section className="grid gap-2">
        <h2 className="mb-1">{text.title}</h2>
        <ChessCom />
        {account && (
          <>
            <RankingChoice isRanked={account.isRanked} />
            <Row
              icon={<Icon className="size-10" name="carta" />}
              text={leave.isError ? text.leaveFailed : account.email}
              title={text.name}
            >
              <Button
                disabled={leave.isPending}
                onClick={() => {
                  leave.mutate();
                }}
                variant="outline"
              >
                {text.leave}
              </Button>
            </Row>
          </>
        )}
        {api && (
          // On a phone the menu has no room for it.
          <Feedback
            api={api}
            className={`${ROW} w-full cursor-pointer font-bold hover:inset-ring-2 hover:inset-ring-foreground md:hidden`}
          />
        )}
        <div className="flex flex-wrap gap-x-6">
          <a className="py-3 font-semibold underline" href={site.privacy}>
            {t().profile.privacy}
          </a>
          <a className="py-3 font-semibold underline" href={site.terms}>
            {t().profile.terms}
          </a>
        </div>
        {account && <DeleteAccount />}
      </section>
    </ProfileFrame>
  );
}
