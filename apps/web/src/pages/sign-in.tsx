import { Button } from "@chess/ui/components/button";
import { CodeField } from "@chess/ui/components/code-field";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Navigate, useNavigate, useSearch } from "@tanstack/react-router";
import type { ReactElement, ReactNode } from "react";
import { useEffect, useState } from "react";
import { SITE } from "../i18n/site.ts";
import { currentLanguage, t } from "../i18n/language.ts";
import type { Provider } from "../lib/account.ts";
import {
  accountQuery,
  enterCode,
  goToProvider,
  sendCode,
  SignInError,
  waysQuery,
} from "../lib/account.ts";
import { api } from "../lib/api.ts";
import { visits } from "../lib/visits.ts";
import { GitHubMark } from "../parts/github-mark.tsx";

const WAIT = 30;

function GoogleMark(): ReactElement {
  return (
    <svg aria-hidden height="20" viewBox="0 0 48 48" width="20">
      <path
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
        fill="#EA4335"
      />
      <path
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
        fill="#4285F4"
      />
      <path
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
        fill="#FBBC05"
      />
      <path
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
        fill="#34A853"
      />
    </svg>
  );
}

function ProviderButton({
  children,
  isBusy,
  mark,
  onClick,
}: {
  children: ReactNode;
  isBusy: boolean;
  mark: ReactElement;
  onClick: () => void;
}): ReactElement {
  return (
    <button
      className="flex min-h-12 cursor-pointer items-center justify-center gap-2.5 rounded-sm border border-[#747775] bg-white dark:border-[#8e918f] dark:bg-[#131314] dark:text-[#e3e3e3] px-3 font-[Google_Sans,Roboto,Arial,sans-serif] text-[15px] font-medium text-[#1f1f1f] hover:bg-background disabled:opacity-60"
      disabled={isBusy}
      onClick={onClick}
      type="button"
    >
      {mark}
      {children}
    </button>
  );
}

function problemOf(error: Error): string {
  const text = t().signIn;
  const code = error instanceof SignInError ? error.code : "";
  if (code === "TOO_MANY_REQUESTS") {
    return text.tooMany;
  }
  if (code === "INVALID_EMAIL" || code === "VALIDATION_ERROR") {
    return text.emailWrong;
  }
  if (code === "MAIL_FAILED") {
    return text.mailFailed;
  }
  return text.failed;
}

function codeProblemOf(error: Error): string {
  const text = t().signIn;
  const code = error instanceof SignInError ? error.code : "";
  if (code === "OTP_EXPIRED") {
    return text.codeExpired;
  }
  if (code === "TOO_MANY_ATTEMPTS") {
    return text.codeTries;
  }
  return code === "INVALID_OTP" ? text.codeWrong : problemOf(error);
}

function useCountdown(): [number, () => void] {
  const [left, setLeft] = useState(WAIT);
  useEffect(() => {
    if (left === 0) {
      return;
    }
    const timer = setTimeout(() => {
      setLeft(left - 1);
    }, 1000);
    return () => {
      clearTimeout(timer);
    };
  }, [left]);
  return [
    left,
    () => {
      setLeft(WAIT);
    },
  ];
}

function EnterCode({
  email,
  onChangeEmail,
}: {
  email: string;
  onChangeEmail: () => void;
}): ReactElement {
  const text = t().signIn;
  const client = useQueryClient();
  const [code, setCode] = useState("");
  const [left, restart] = useCountdown();
  const enter = useMutation({
    mutationFn: (typed: string) => enterCode(email, typed),
    onError: () => {
      setCode("");
    },
    onSuccess: () => client.invalidateQueries({ queryKey: accountQuery.queryKey }),
  });
  const resend = useMutation({ mutationFn: () => sendCode(email), onSuccess: restart });
  const problem =
    (enter.error && codeProblemOf(enter.error)) ?? (resend.error && problemOf(resend.error));
  return (
    <>
      <div>
        <h1 className="text-[28px]/9">{text.codeTitle}</h1>
        <p className="wrap-anywhere text-muted-foreground">{text.codeText(email)}</p>
      </div>
      <CodeField
        describedBy="code-problem"
        isDisabled={enter.isPending || enter.isSuccess}
        isWrong={enter.isError && code === ""}
        onChange={setCode}
        onComplete={(typed) => {
          enter.mutate(typed);
        }}
        value={code}
      />
      <p className="text-destructive empty:hidden" id="code-problem" role="alert">
        {problem}
      </p>
      <div className="grid grid-cols-2 gap-3 [&>*]:px-2">
        <Button
          disabled={left > 0 || resend.isPending}
          onClick={() => {
            enter.reset();
            resend.mutate();
          }}
          variant="outline"
        >
          {left > 0 ? text.resendIn(left) : text.anotherCode}
        </Button>
        <Button onClick={onChangeEmail} variant="ghost">
          {text.changeEmail}
        </Button>
      </div>
    </>
  );
}

/** Each button only exists when the server has its keys. */
function Providers({
  isBusy,
  onChoose,
}: {
  isBusy: boolean;
  onChoose: (provider: Provider) => void;
}): ReactElement | null {
  const { data: ways } = useQuery(waysQuery);
  if (!ways?.google && !ways?.github) {
    return null;
  }
  return (
    <>
      {ways.google && (
        <ProviderButton
          isBusy={isBusy}
          mark={<GoogleMark />}
          onClick={() => {
            onChoose("google");
          }}
        >
          {t().signIn.with("Google")}
        </ProviderButton>
      )}
      {ways.github && (
        <ProviderButton
          isBusy={isBusy}
          mark={<GitHubMark />}
          onClick={() => {
            onChoose("github");
          }}
        >
          {t().signIn.with("GitHub")}
        </ProviderButton>
      )}
      <p className="flex items-center gap-3 text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
        {t().signIn.or}
      </p>
    </>
  );
}

function ChooseWay({
  email,
  hasFailed,
  isNew,
  onSent,
}: {
  email: string;
  hasFailed: boolean;
  isNew: boolean;
  onSent: (email: string) => void;
}): ReactElement {
  const text = t().signIn;
  const site = SITE[currentLanguage()];
  const navigate = useNavigate();
  const send = useMutation({
    mutationFn: sendCode,
    onSuccess: (_, sentTo) => {
      onSent(sentTo);
    },
  });
  const provider = useMutation({ mutationFn: (name: Provider) => goToProvider(name) });
  const error = send.error ?? provider.error;
  const problem = error ? problemOf(error) : hasFailed && text.cancelled;
  return (
    <>
      <div>
        <h1 className="text-[28px]/9">{isNew ? text.newTitle : text.title}</h1>
        <p className="text-muted-foreground">{isNew ? text.newText : text.text}</p>
      </div>
      <Providers
        isBusy={provider.isPending || provider.isSuccess}
        onChoose={(name) => {
          provider.mutate(name);
        }}
      />
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          const typed = new FormData(event.currentTarget).get("email");
          send.mutate(typeof typed === "string" ? typed.trim() : "");
        }}
      >
        <label className="grid gap-2 font-semibold">
          {text.email}
          <input
            autoComplete="email"
            className="min-h-13 rounded-md border-2 border-border bg-card px-4 text-lg font-normal focus:border-foreground focus:outline-none"
            defaultValue={email}
            name="email"
            placeholder={text.emailExample}
            required
            type="email"
          />
        </label>
        <p className="text-destructive empty:hidden" role="alert">
          {problem}
        </p>
        <Button disabled={send.isPending} type="submit">
          {send.isPending ? text.sending : text.getCode}
        </Button>
      </form>
      <Button onClick={() => void navigate({ to: "/app" })} variant="ghost">
        {isNew ? text.without : text.back}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        {text.agree.start}
        <a className="underline" href={site.terms}>
          {text.agree.terms}
        </a>
        {text.agree.and}
        <a className="underline" href={site.privacy}>
          {text.agree.privacy}
        </a>
        .
      </p>
    </>
  );
}

export function SignIn(): ReactElement {
  const { error, lesson } = useSearch({ from: "/app/sign-in" });
  const { data: account } = useQuery(accountQuery);
  const [email, setEmail] = useState("");
  const [isSent, setSent] = useState(false);
  useEffect(() => {
    visits.note({ isAccountOffered: true });
  }, []);
  if (account || !api) {
    return <Navigate replace to="/app" />;
  }
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <div className="grid w-full max-w-110 animate-rise gap-4 rounded-lg bg-card p-6">
        {isSent ? (
          <EnterCode
            email={email}
            onChangeEmail={() => {
              setSent(false);
            }}
          />
        ) : (
          <ChooseWay
            email={email}
            hasFailed={error !== undefined}
            isNew={lesson !== undefined}
            onSent={(sentTo) => {
              setEmail(sentTo);
              setSent(true);
            }}
          />
        )}
      </div>
    </main>
  );
}
