# Going live

Everything here needs a person: a domain, an account or a decision.

## 1. Domain

The site and the API must share a domain, for example `example.com` and `api.example.com`. The sign-in cookie does not work between `workers.dev` and another address.

| Variable | Example |
|---|---|
| `VITE_SITE_URL` | `https://example.com` |
| `VITE_API_URL` | `https://api.example.com/trpc` |
| `VITE_REPO_URL` | your repository, only if you run a changed copy |
| `VITE_CONTACT_EMAIL` | shown on the privacy and terms pages |
| `WEB_ORIGIN` | `https://example.com` |
| `API_URL` | `https://api.example.com` |
| `CLIENT_IP_HEADER` | `cf-connecting-ip` behind Cloudflare. Without it, everyone shares one limit |

The `VITE_` ones are read when the site is built. Also add `Sitemap: https://example.com/sitemap.xml` to `apps/web/public/robots.txt`.

## 2. Secrets

Never use the values of `.env.example` in production. Make `AUTH_SECRET` with `openssl rand -base64 32`, and choose new passwords for Postgres and for the file storage.

## 3. E-mail

We use Resend, and nothing depends on it. `MAIL_PROVIDER` chooses who delivers:

| `MAIL_PROVIDER` | Also set | When |
|---|---|---|
| `resend` | `RESEND_API_KEY` | Launch |
| `smtp` | `SMTP_URL` | Local mailbox, or any other service |

1. In Resend, add a domain, for example `mail.example.com`, and create the DNS records it shows. Until then it [only delivers to your own address](https://resend.com/docs/api-reference/errors).
2. Add a DMARC record too. Without these records, codes land in spam and nobody can sign in.
3. Create an API key that can only send.
4. Set `MAIL_FROM`, for example `Fun with Chess <entrar@mail.example.com>`.
5. Leave open and click tracking off. The privacy page promises no trackers.

**Limit:** the free plan sends [100 mails a day and 3,000 a month](https://resend.com/pricing) (December 2026). Each code is one mail, and so is each message to `FEEDBACK_TO`. When the day is used up, the sign-in page says the mail did not go out. Google and GitHub sign-ins send nothing, so turn them on.

**To leave Resend:** set `MAIL_PROVIDER=smtp` and the `SMTP_URL` of the new service. For a service with its own API, add one file in `apps/api/src/mail` that makes a `MailProvider`, and one line in `mailer.ts`.

## 4. Google button (optional)

1. Open [Google Auth Platform](https://console.cloud.google.com/auth/clients) and create a project.
2. Fill in the consent screen with the app's name, the privacy page and the terms page.
3. Create a client of type **Web application**.
4. Add the redirect address `https://api.example.com/api/auth/callback/google`. For local use, add `http://localhost:8790/api/auth/callback/google`.
5. Copy the two values to `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

## 5. GitHub button (optional)

1. Open [New OAuth app](https://github.com/settings/applications/new).
2. Callback address: `https://api.example.com/api/auth/callback/github`. Make a second app for local use.
3. Create a client secret, and copy both values to `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`.

Each button appears only when both of its values exist.

## 6. Server

Run three commands from `apps/api`: `bun src/migrate.ts` once per release, then `bun run start` and `bun run start:worker`. Back up Postgres every day, and restore a backup once before launch.

## 7. GitHub Actions and the homelab

`ci.yml` runs only on GitHub's machines. Keep it that way: in a public repository, a pull request from a stranger runs the stranger's code. [GitHub advises against self-hosted runners in public repositories](https://docs.github.com/en/actions/reference/security/secure-use#hardening-for-self-hosted-runners).

When there is a deploy, give it its own workflow:

- It starts only on a push to `main`, never on `pull_request`.
- The runner is a disposable machine or container, isolated from the rest of the home network.
- Secrets live in a GitHub environment that asks for approval.

In the repository settings, ask for approval for all outside contributors, protect `main`, and turn on private vulnerability reporting.

## 8. Last look

- [ ] A lawyer read the privacy and terms pages, in the three languages. They are honest drafts, not legal advice.
- [ ] Signing in works from a phone with a real e-mail.
- [ ] A game by a real Chess.com user, just finished, can be reviewed.
- [ ] Deleting an account works.
