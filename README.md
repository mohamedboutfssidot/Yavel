# Yavel

Discover, compare and book local services. One codebase, two products:

| Product | Mode | Market | Description |
|---|---|---|---|
| **Yavel Web** | `web-us` | San Francisco | Desktop-first website: landing page + app, split view, global search |
| **Yavel Mobile** | `mobile-ma` | Guéliz (Marrakech) | Phone-first app shell, same features |

Other combinations (`web-ma`, `mobile-us`) build from the same sources. Languages: English, French, Arabic (RTL).

The project is a **front end plus a small stateless back end, with no database**:

- `src/` — the app (vanilla JavaScript ES modules, built with Vite)
- `functions/` + `server/` — Cloudflare Pages Functions (`/api/*`): AI assistant proxy, booking and listing notifications
- user data (tickets, history, listings created) stays in the browser (`localStorage`); the demo catalogue lives in the repository

## Quick start

```bash
npm install
npm run dev              # web, San Francisco  -> http://localhost:5173
npm run dev:mobile-ma    # mobile, Guéliz      -> http://localhost:5174
npm test                 # unit + end-to-end tests (jsdom), ~30 s
npm run build            # dist/web-us and dist/mobile-ma
```

Node 20.14 or later (`.nvmrc` pins 20).

## Scripts

| Script | What it does |
|---|---|
| `dev`, `dev:web-us`, `dev:web-ma`, `dev:mobile-ma`, `dev:mobile-us` | Vite dev server for one product |
| `build:web-us`, `build:mobile-ma`, … | Production build into `dist/<mode>` |
| `build:cf:web` / `build:cf:mobile` | Build commands of the two Cloudflare Pages projects (`web-us` / `mobile-us`) → `dist/cf` |
| `build:cf` | Same build, mode taken from the `YAVEL_MODE` variable (default `web-us`) → `dist/cf` |
| `dev:cf` | Build then run the site **and** the `/api` functions locally with Wrangler |
| `test` | `node --test` on `tests/*.test.mjs` |
| `gen:debug` | Regenerates `src/debug.js` (test hook, see docs/ARCHITECTURE.md) |

## Project structure

```
src/
  main.js              entry point: imports every module in evaluation order, then boots the app
  core/                infrastructure: i18n, state, icons, DOM helpers, market/config, API client, persistence
  data/                catalogue constants (categories, actions, product fields, sections, templates)
  i18n/                en.json fr.json ar.json (+ content.js for translated demo content)
  markets/             ma.js us.js: demo services, notifications, areas, hours, plans, UI overrides per market
  features/            one module per feature: service page, booking flow, notifications, builder, AI, search…
  app/                 shell (render loop, navigation, header) and global event delegation
  styles/              CSS in cascade order (index.css imports the files)
  assets/photos/       photos + photos.js (maps them to categories, products and services)
functions/api/         Cloudflare Pages Functions: health, ai, booking, listings
server/                shared back-end code (HTTP helpers, validation, mail)
public/                _headers (security headers, CSP), _routes.json, og-share.png
tests/                 node:test suites + jsdom helper
docs/                  architecture, deployment, API, roadmap, assets
```

## Deploy on Cloudflare Pages (no database)

Short version (details in [docs/DEPLOY_CLOUDFLARE.md](docs/DEPLOY_CLOUDFLARE.md)):

1. Push the repository to GitHub.
2. Create **two Pages projects** from the same repo:
   - `yavel-web` → variable `YAVEL_MODE=web-us`
   - `yavel-mobile` → variable `YAVEL_MODE=mobile-ma`
3. Build command: `npm run build:cf:web` for the website, `npm run build:cf:mobile` for the phone app. For both: output directory `dist/cf`, `NODE_VERSION=22`. No `YAVEL_MODE` variable is needed.
4. Optional secrets (Settings → Variables and Secrets): `ANTHROPIC_API_KEY` for the AI assistant, `RESEND_API_KEY` + `MAIL_FROM` + `NOTIFY_TO` for booking and listing e-mails.

Without secrets the app still works: the AI assistant falls back to a basic text extraction and bookings stay simulated.

## Status

This is a **working product prototype**, not a finished product: payments, bookings and orders are simulated, the catalogue is demo data, and there are no accounts. See [docs/ROADMAP.md](docs/ROADMAP.md) for the path to a real product and [docs/MIGRATION.md](docs/MIGRATION.md) for the known technical debt.

## Licence and assets

Choose a licence before publishing. Icons: Ionicons 7.4.0 (MIT). The demo photos need a licence check, see [docs/ASSETS.md](docs/ASSETS.md).
