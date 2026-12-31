import { APP_NAME } from "@chess/coach/name";
import type { Language } from "@chess/coach";
import { Picture } from "@chess/ui/components/picture";
import { Link } from "@tanstack/react-router";
import type { Locale } from "date-fns";
import { format } from "date-fns";
import { enUS } from "date-fns/locale/en-US";
import { es } from "date-fns/locale/es";
import { ptBR } from "date-fns/locale/pt-BR";
import type { ReactElement } from "react";
import { pageLinks } from "../i18n/alternates.ts";
import type { SitePage } from "../i18n/site.ts";
import { SITE } from "../i18n/site.ts";
import { LanguageMenu } from "../parts/language-menu.tsx";

export interface LegalText {
  intro: string;
  sections: Array<{ paragraphs: Array<string>; title: string }>;
  title: string;
}

const UPDATED = new Date(2026, 11, 31);

const WORDS: Record<
  Language,
  { contact: string; languages: string; locale: Locale; updated: string }
> = {
  en: { contact: "Contact", languages: "Language", locale: enUS, updated: "Updated on" },
  es: { contact: "Contacto", languages: "Idioma", locale: es, updated: "Actualizado el" },
  "pt-BR": { contact: "Contato", languages: "Idioma", locale: ptBR, updated: "Atualizado em" },
};

const contact = import.meta.env.VITE_CONTACT_EMAIL;

export function legalHead(page: SitePage, language: Language, { intro, title }: LegalText) {
  return {
    links: pageLinks(page, language),
    meta: [{ title: `${title} · ${APP_NAME}` }, { content: intro, name: "description" }],
  };
}

export function LegalPage({
  language,
  page,
  text: { intro, sections, title },
}: {
  language: Language;
  page: SitePage;
  text: LegalText;
}): ReactElement {
  const words = WORDS[language];
  return (
    <div className="mx-auto w-full max-w-180 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-x-6">
        <Link
          className="inline-flex items-center gap-2 py-3 text-lg font-bold"
          to={SITE[language].home}
        >
          <Picture className="size-8 dark:invert" name="pieces/bR" />
          {APP_NAME}
        </Link>
        <LanguageMenu label={words.languages} language={language} page={page} />
      </div>
      <main className="mt-8 grid gap-8 text-lg/8">
        <div>
          <h1 className="text-4xl/11">{title}</h1>
          <p className="mt-1 text-base text-muted-foreground">
            {words.updated} {format(UPDATED, "PPP", { locale: words.locale })}
          </p>
          <p className="mt-4">{intro}</p>
        </div>
        {sections.map(({ paragraphs, title: name }) => (
          <section className="grid gap-2" key={name}>
            <h2>{name}</h2>
            {paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}
        {contact && (
          <section>
            <h2>{words.contact}</h2>
            <a className="inline-block py-2 underline" href={`mailto:${contact}`}>
              {contact}
            </a>
          </section>
        )}
      </main>
    </div>
  );
}
