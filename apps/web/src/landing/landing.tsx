import { APP_NAME } from "@chess/coach/name";
import type { Language } from "@chess/coach";
import { buttonVariants } from "@chess/ui/components/button";
import { Picture } from "@chess/ui/components/picture";
import { Link } from "@tanstack/react-router";
import type { ReactElement, ReactNode } from "react";
import { SITE } from "../i18n/site.ts";
import { GitHubMark } from "../parts/github-mark.tsx";
import { Hero } from "./hero.tsx";
import { LanguageMenu } from "../parts/language-menu.tsx";
import { Steps } from "./steps.tsx";
import type { LandingText } from "./text/pt.ts";

/** A changed copy must offer its own source (AGPL-3.0), so a fork can say where it is. */
const REPO_URL = import.meta.env.VITE_REPO_URL || "https://github.com/funwithchess/funwithchess";
const STUDY_URL =
  "https://www.psychologicalscience.org/news/releases/which-study-strategies-make-the-grade.html";

/** The subjects follow `lib/coaches.ts`: who speaks about what in a lesson. */
const COACHES = [
  { drawing: "lasker", name: "Lasker" },
  { drawing: "morphy", name: "Morphy" },
  { drawing: "capablanca", name: "Capablanca" },
  { drawing: "menchik", name: "Menchik" },
] as const;

const PLACES = ["how", "method", "coaches", "questions"] as const;

export interface LandingProps {
  language: Language;
  text: LandingText;
}

const WIDE = "mx-auto w-full max-w-312 px-4 md:px-8";
const TITLE = "text-[28px]/9 md:text-4xl/11";

function Brand(): ReactElement {
  return (
    <span className="flex items-center gap-2 text-lg/5 font-bold">
      <Picture className="size-8 shrink-0 dark:invert" name="pieces/bR" />
      {APP_NAME}
    </span>
  );
}

function Header({ language, text }: LandingProps): ReactElement {
  return (
    <header
      className={`${WIDE} flex min-h-22 items-center justify-between gap-x-2 lg:grid lg:grid-cols-[1fr_auto_1fr]`}
    >
      <Brand />
      <nav aria-label={text.menu} className="flex gap-6 max-lg:hidden">
        {PLACES.map((id) => (
          <a className="py-3 hover:underline" href={`#${id}`} key={id}>
            {text.places[id]}
          </a>
        ))}
      </nav>
      <div className="flex items-center sm:gap-2 lg:justify-self-end">
        <LanguageMenu label={text.languages} language={language} page="home" />
        <a
          aria-label={text.github}
          className="grid size-11 place-items-center rounded-md hover:bg-secondary"
          href={REPO_URL}
          title={text.github}
        >
          <GitHubMark size={26} />
        </a>
        <Link
          className={`${buttonVariants({ variant: "outline" })} max-sm:px-3`}
          search={{ language }}
          to="/app"
        >
          {text.open}
        </Link>
      </div>
    </header>
  );
}

function Section({
  children,
  id,
  isGrey = false,
}: {
  children: ReactNode;
  id: string;
  isGrey?: boolean;
}): ReactElement {
  return (
    <section
      aria-labelledby={`${id}-title`}
      className={isGrey ? "bg-background" : "bg-card"}
      id={id}
    >
      <div className={`${WIDE} py-16 md:py-24`}>{children}</div>
    </section>
  );
}

function Method({ text }: { text: LandingText["method"] }): ReactElement {
  return (
    <Section id="method" isGrey>
      <div className="grid gap-10 md:grid-cols-2 md:gap-32">
        <div>
          <h2 className={TITLE} id="method-title">
            {text.title}
          </h2>
          <p className="mt-3 text-lg text-muted-foreground">{text.text}</p>
          <a className="mt-2 inline-block py-2 font-semibold underline" href={STUDY_URL}>
            {text.study}
          </a>
        </div>
        <div className="grid gap-6">
          {text.principles.map(({ text: reason, title }) => (
            <div key={title}>
              <h3 className="text-xl font-bold">{title}</h3>
              <p className="mt-1 text-muted-foreground">{reason}</p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

function Coaches({ text }: { text: LandingText["coaches"] }): ReactElement {
  return (
    <Section id="coaches">
      <h2 className={TITLE} id="coaches-title">
        {text.title}
      </h2>
      <p className="mt-2 text-lg text-muted-foreground">{text.text}</p>
      <ul className="mt-10 grid grid-cols-2 gap-8 md:grid-cols-4">
        {COACHES.map(({ drawing, name }) => (
          <li key={name}>
            <Picture className="size-24 rounded-md bg-border" isLazy name={`coaches/${drawing}`} />
            <h3 className="mt-3 text-xl font-bold">{name}</h3>
            <p className="text-muted-foreground">{text.subjects[drawing]}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Reasons({
  isFit = false,
  reasons,
  title,
}: {
  isFit?: boolean;
  reasons: Array<string>;
  title: string;
}): ReactElement {
  return (
    <div className="rounded-lg bg-card p-6">
      <h3 className="text-xl font-bold">{title}</h3>
      <ul className="mt-3 grid gap-3">
        {reasons.map((reason) => (
          <li className="flex gap-3" key={reason}>
            <span
              aria-hidden
              className={isFit ? "font-bold text-success-text" : "font-bold text-muted-foreground"}
            >
              {isFit ? "✓" : "✕"}
            </span>
            {reason}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ForWhom({ text }: { text: LandingText["fits"] }): ReactElement {
  return (
    <Section id="for-whom" isGrey>
      <h2 className={TITLE} id="for-whom-title">
        {text.title}
      </h2>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Reasons isFit reasons={text.yes} title={text.yesTitle} />
        <Reasons reasons={text.no} title={text.noTitle} />
      </div>
    </Section>
  );
}

function Questions({ text }: { text: LandingText }): ReactElement {
  return (
    <Section id="questions">
      <div className="grid gap-10 md:grid-cols-2 md:gap-32">
        <div>
          <h2 className={TITLE} id="questions-title">
            {text.questions}
          </h2>
          <a className={buttonVariants({ className: "mt-5" })} href="#start">
            {text.hero.button}
          </a>
        </div>
        <div className="grid gap-6">
          {text.answers.map(({ answer, question }) => (
            <div key={question}>
              <h3 className="text-xl font-bold">{question}</h3>
              <p className="mt-1 text-muted-foreground">{answer}</p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

function Community({ text }: { text: LandingText["community"] }): ReactElement {
  return (
    <section className="bg-rail text-white">
      <div className={`${WIDE} grid justify-items-center gap-4 py-16 text-center md:py-24`}>
        <h2 className={TITLE}>{text.title}</h2>
        <p className="text-lg text-rail-foreground">{text.text}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <a className={buttonVariants({ variant: "outline" })} href={REPO_URL}>
            <GitHubMark />
            {text.see}
          </a>
          <a className={buttonVariants({ variant: "outline" })} href={`${REPO_URL}/issues/new`}>
            {text.idea}
          </a>
        </div>
      </div>
    </section>
  );
}

function Footer({ language, text }: LandingProps): ReactElement {
  const { credits, independent, label, licence, privacy, tagline, terms } = text.footer;
  const { privacy: privacyPage, terms: termsPage } = SITE[language];
  return (
    <footer className="border-t border-border bg-card">
      <div className={`${WIDE} py-12`}>
        <div className="flex flex-wrap justify-between gap-8">
          <div>
            <Brand />
            <p className="mt-2 text-muted-foreground">{tagline}</p>
          </div>
          <nav aria-label={label} className="flex flex-wrap gap-x-6">
            {PLACES.map((id) => (
              <a className="py-3 text-muted-foreground hover:underline" href={`#${id}`} key={id}>
                {text.places[id]}
              </a>
            ))}
            <Link className="py-3 text-muted-foreground hover:underline" to={privacyPage}>
              {privacy}
            </Link>
            <Link className="py-3 text-muted-foreground hover:underline" to={termsPage}>
              {terms}
            </Link>
            <a
              className="inline-flex items-center gap-2 py-3 text-muted-foreground hover:underline"
              href={REPO_URL}
            >
              <GitHubMark size={18} />
              GitHub
            </a>
          </nav>
        </div>
        <div className="mt-10 border-t border-border pt-6 text-sm text-muted-foreground">
          <p>{licence}</p>
          <p>
            {credits[0]}
            <a className="underline" href="https://github.com/nmrugg/stockfish.js">
              Stockfish
            </a>
            {credits[1]}
          </p>
          <p>{independent}</p>
        </div>
      </div>
    </footer>
  );
}

export function Landing({ language, text }: LandingProps): ReactElement {
  return (
    <>
      <a
        className="absolute z-1 -translate-y-full bg-card p-4 font-semibold focus:translate-y-0"
        href="#content"
      >
        {text.skip}
      </a>
      <Header language={language} text={text} />
      <main id="content" tabIndex={-1}>
        <Hero className={WIDE} language={language} text={text.hero} />
        <Section id="how">
          <h2 className={TITLE} id="how-title">
            {text.places.how}
          </h2>
          <Steps text={text.steps} />
        </Section>
        <Method text={text.method} />
        <Coaches text={text.coaches} />
        <ForWhom text={text.fits} />
        <Questions text={text} />
        <Community text={text.community} />
      </main>
      <Footer language={language} text={text} />
    </>
  );
}
