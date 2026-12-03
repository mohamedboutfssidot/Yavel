# Deploying on Cloudflare Pages

Cloudflare Pages serves the static front end and runs the functions in `functions/` as the back end.
No database or storage binding is required.

## 1. Two projects from one repository

| Project | Build command | Result |
|---|---|---|
| `yavel-web` | `npm run build:cf:web` | Website, American content (San Francisco, USD, English) |
| `yavel-mobile` | `npm run build:cf:mobile` | Phone app, Moroccan content (Guéliz, MAD, FR / EN / AR) |

Two independent choices are made at build time:

- **Market (content)**: `src/markets/us.js` and `src/markets/ma.js` hold everything that differs by country (city,
  currency, demo services, notifications, plans, texts). The two files are separate and never mixed.
- **Target (layout)**: `web` adds the landing page, side navigation, global search and split view; `mobile` is the
  phone shell. Same screens and logic.

Any combination exists (`web-us`, `web-ma`, `mobile-us`, `mobile-ma`); the project's build command picks one.

In Cloudflare: **Workers & Pages → Create → Pages → Connect to Git**, pick the repository, then for each project:

- Framework preset: **None**
- Build command: see the table (each project has its own)
- Build output directory: `dist/cf`
- Root directory: empty (or `/`)
- Environment variables (Production and Preview): `NODE_VERSION=22` only. The build command picks the version, so
  there is no `YAVEL_MODE` to keep in sync

`functions/` is detected automatically. `public/_routes.json` restricts function invocations to `/api/*`, and
`public/_headers` adds the security headers and the Content-Security-Policy.

## 2. Secrets (optional features)

Settings → Variables and Secrets (add them as **Secret**):

| Name | Needed for | Notes |
|---|---|---|
| `ANTHROPIC_API_KEY` | AI assistant (`/api/ai`) | Without it the builder falls back to a basic text extraction |
| `ANTHROPIC_MODEL_DEFAULT`, `ANTHROPIC_MODEL_QUICK` | model override | defaults `claude-sonnet-5-5` and `claude-haiku-5-5` |
| `RESEND_API_KEY`, `MAIL_FROM`, `NOTIFY_TO` | booking and listing e-mails | `NOTIFY_TO` is the platform inbox; recipients are never read from requests |
| `ALLOWED_ORIGINS` | calling `/api` from another origin | comma-separated; same origin is always allowed |

Check a deployment with `GET https://<project>.pages.dev/api/health` → `{"ok":true,"ai":true,"mail":true,…}`.
The front end reads this once and shows only the features that are configured.

## 3. Protect the AI endpoint

The AI endpoint costs money per call. In addition to the built-in per-IP limiter:

1. Cloudflare dashboard → Security → WAF → **Rate limiting rules**: match `URI Path equals /api/ai`, 20 requests per 10 minutes per IP, action Block.
2. Set a monthly spend limit on the Anthropic API key.
3. Keep the key as a Secret and rotate it if it leaks.

## 4. Local development with the back end

```bash
cp .dev.vars.example .dev.vars   # fill in the keys you have
npm run dev:cf                   # builds dist/cf and runs Pages + Functions on http://localhost:8788
```

`npm run dev` (Vite) serves the front end only; `/api/health` is then unreachable and the app uses its offline fallbacks.

## 5. Custom domain and sub-paths

Add the domain under Custom domains in each project. If the site must live under a sub-path, build with
`BASE_PATH=/yavel/ npm run build:cf` (assets use relative URLs by default).

## 6. Releases

Every push to the production branch redeploys; pull requests get preview URLs. The `CI` GitHub workflow runs the tests and both builds on each push.
