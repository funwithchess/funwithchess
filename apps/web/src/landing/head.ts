import { APP_NAME } from "@chess/coach/name";
import type { Language } from "@chess/coach";
import { absolute, pageLinks } from "../i18n/alternates.ts";
import { SITE } from "../i18n/site.ts";
import type { LandingText } from "./text/pt.ts";

const OPEN_GRAPH: Record<Language, { locale: string; picture: string }> = {
  en: { locale: "en_US", picture: "/og-en.png" },
  es: { locale: "es_ES", picture: "/og-es.png" },
  "pt-BR": { locale: "pt_BR", picture: "/og.png" },
};

/** What the page already shows, in the vocabulary that search and answer engines read. */
function structuredData({ answers, head }: LandingText, language: Language): string {
  const url = absolute(SITE[language].home);
  const publisher = { "@type": "Organization", name: APP_NAME, url: absolute("/") };
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", inLanguage: language, name: APP_NAME, publisher, url },
      {
        "@type": "WebApplication",
        applicationCategory: "GameApplication",
        description: head.description,
        inLanguage: language,
        isAccessibleForFree: true,
        name: APP_NAME,
        offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
        operatingSystem: "Web",
        publisher,
        url,
      },
      {
        "@type": "FAQPage",
        inLanguage: language,
        mainEntity: answers.map(({ answer, question }) => ({
          "@type": "Question",
          acceptedAnswer: { "@type": "Answer", text: answer },
          name: question,
        })),
      },
    ],
  });
}

export function landingHead(text: LandingText, language: Language) {
  const { description, picture: pictureText, title } = text.head;
  const { locale, picture } = OPEN_GRAPH[language];
  const url = absolute(SITE[language].home);
  return {
    links: pageLinks("home", language),
    meta: [
      { title },
      { content: description, name: "description" },
      { content: title, property: "og:title" },
      { content: description, property: "og:description" },
      { content: "website", property: "og:type" },
      { content: locale, property: "og:locale" },
      { content: APP_NAME, property: "og:site_name" },
      { content: "summary_large_image", name: "twitter:card" },
      ...(url
        ? [
            { content: url, property: "og:url" },
            { content: absolute(picture), property: "og:image" },
            { content: pictureText, property: "og:image:alt" },
          ]
        : []),
    ],
    scripts: [{ children: structuredData(text, language), type: "application/ld+json" }],
  };
}
