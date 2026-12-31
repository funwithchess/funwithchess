# Landing: content, SEO, GEO and AEO

Design: Figma, page "Protótipo", frames "Landing" and "Landing · Celular".

## How it is served

- The web app is TanStack Start on Cloudflare Workers. `/` is turned into HTML at build time and served as a static file; no server runs per visit.
- `/app` and everything under it runs only in the browser (`ssr: false`) and has `noindex`: lessons live in `localStorage`.
- An unknown address answers a real 404 from the Worker.
- Code: `apps/web/src/landing/`. Text is in `text/`, one file per language, metadata and structured data in `head.ts`.
- `VITE_SITE_URL` fills the canonical link, the sitemap and the shared picture. `VITE_REPO_URL` changes where the GitHub links go; without it they go to the original repository. Both are read at build time.
- `@cloudflare/vite-plugin` stays on version 1: version 2 is a beta, does not read `wrangler.jsonc`, and TanStack's Cloudflare guide does not cover it yet (checked December 2026).

The page promises only what works. It leaves out Lichess, which is in Figma.

## Purpose

A free, open chess community with an easy method for people who play for fun. Not a tool for professionals. No exhausting routine.

## What we may claim

- Say: the method teaches you to think before moving, on the board.
- Do not say chess improves general reasoning, intelligence or grades. [Sala and Gobet](https://journals.sagepub.com/doi/10.1177/0963721417712760) found that this kind of transfer rarely happens.
- Trying first and spaced review: the two techniques rated highest of ten in [Dunlosky et al., 2013](https://www.psychologicalscience.org/news/releases/which-study-strategies-make-the-grade.html). The studies are about learning in general, not about this app.

## Page metadata

- Title: `Fun with Chess: evolua no xadrez com suas próprias partidas`
- Description: `Grátis e de código aberto. Digite seu usuário do Chess.com e entenda, em poucos minutos, o lance que decidiu sua partida.`
- Portuguese at `/`, English at `/en`, Spanish at `/es`. Each page has its own `lang`, canonical link, sharing picture and `hreflang` links to the other two; `x-default` is `/en`. Nobody is redirected by the browser language.

## Structure in code

- One `h1` in the hero. One `h2` per section. `h3` for steps, principles, masters and questions.
- Landmarks: `header`, `nav`, `main`, `footer`, plus a "skip to content" link.
- All text in the HTML sent by the server. The engine (Stockfish) loads only after the person asks for a game.
- Questions stay open on the page. The answer starts with the direct reply.
- Structured data: `WebSite`, `WebApplication`, `Organization` and `FAQPage`, matching what the page shows.

## What Google says now (checked December 2026)

- The FAQ rich result [is no longer shown](https://developers.google.com/search/updates). Keep the questions for people and for answer engines, not for that feature.
- `llms.txt` is [not needed for Google Search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) and does not change ranking.
- No special markup is required for AI answers. Useful, original text matters most.

## Accessibility

- Text contrast measured in the design: lowest 5.07:1 (WCAG AA asks for 4.5:1).
- Each board needs a text alternative that describes the position and the idea.
- Everything works by keyboard, with visible focus. Respect reduced motion.
- Links in the footer need at least 24 px of touch height.

## Next pages, once the app works

One page per real question, each with a playable board: como parar de perder peças, como analisar uma partida, o que fazer depois da abertura. Write them by hand; avoid mass-produced pages.

## Needed before launch

See [going live](going-live.md).
