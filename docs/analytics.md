# Product analytics

**Status (31 December 2026):** we chose [Umami](https://github.com/umami-software/umami), hosted by us. Nothing is built yet, and the app sends no usage data. We return to it after the other launch work.

## Why Umami

- MIT licence, and it uses PostgreSQL, which we already run.
- [No cookies](https://docs.umami.is/docs/faq), and it accepts [our own events](https://docs.umami.is/docs/track-events).

| Not chosen | Why |
|---|---|
| [Plausible Community Edition](https://plausible.io/self-hosted-web-analytics) | Also needs ClickHouse and [2 GB of memory](https://github.com/plausible/community-edition). Funnels are not included |
| [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/faq/) | No events of our own, so it only counts visits |
| [PostHog](https://posthog.com/docs/self-host) | Asks for 16 GB of memory, with no support for self-hosting |

## Proposal, not decided yet

**Measure only whether people learn:**

1. Saw the landing page, then looked up their games.
2. Opened the first lesson.
3. Finished and saved a lesson.
4. Came back to review, and whether they got it right.
5. An analysis failed or was slow.

The longer list in [interface-study.md](interface-study.md#what-to-measure) came first. Choose from it, do not add to it.

**Never send:** Chess.com usernames, e-mails, nicknames, games, anything typed, or full page addresses, which can contain a player's name. No screen recording.

**Be open about it:**

- A switch in Profile, and respect for the browser's "Do Not Track". Umami [needs a setting for that](https://docs.umami.is/docs/tracker-configuration).
- The exact list of events on the privacy page, in the three languages.
- A public dashboard with the same numbers we see.

## To decide

- [ ] **On or off at first?** Suggested: off, with a short invitation after the first lesson.
- [ ] **Where it runs.** The homelab has no public address. Either [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/), which only makes outgoing connections, or a VPS. The API needs the same decision.
- [ ] **Legal review.** Umami recognises a visit by [IP address and browser](https://docs.umami.is/docs/distinct-ids), so "no cookies" does not settle LGPD or GDPR.
