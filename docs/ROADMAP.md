# From prototype to product

Constraint chosen for now: **no database**, front end on Cloudflare Pages plus stateless functions.
That is enough for a credible first launch if bookings are handled by the businesses themselves (e-mail, WhatsApp, phone).

## Stage 0 — Harden what exists (1–2 weeks)
- Move the AI prompts from `features/ai.js` to `functions/api/ai.js` (one endpoint per task, server-side prompts) so the endpoint cannot be used as a general proxy.
- Delete legacy code that is still referenced (`partnerOld`, `partnerStudioOld`, `fxBlockOld`…) once the partner screens use the new builder.
- Replace the demo photos flagged in `ASSETS.md`; add a licence.
- Accessibility pass (keyboard, focus order, contrast, RTL) and a privacy notice (the AI assistant sends text and photos to the Anthropic API).
- Add real analytics only if needed (privacy-friendly, e.g. Cloudflare Web Analytics).

## Stage 1 — Real catalogue without a database (2–4 weeks)
- Listings arrive through `/api/listings` (already implemented); review them by e-mail and merge them into `src/markets/<m>.js`, or add a `data/listings/*.json` folder loaded at build time.
- Real opening hours, addresses and phone numbers; geolocation for distance (the app already reads `st.sw.loc`).
- Replace the generated filler services (`GEN`) with real listings; keep the generator for demos only.
- Booking e-mails go to the platform inbox today; next step is to e-mail the business directly **after** the business verified its address (signed link) to avoid open-relay abuse.

## Stage 2 — Payments and confirmations (4–8 weeks)
- Online payment through a provider supported in the market (Stripe for the US; CMI or Payzone for Morocco), using hosted payment pages so card data never touches this code.
- Business confirmation by e-mail/WhatsApp link: the business confirms or declines, the user sees the status change.
- Signed booking references (HMAC with a secret in the functions) so a ticket can be verified without a database.

## Stage 3 — Accounts and storage (when the limits of Stage 1–2 are felt)
Triggers: users need their tickets on several devices, businesses need a dashboard, or moderation by e-mail becomes too slow.
Options that keep the architecture: Cloudflare D1 (SQL) or KV, or a hosted Postgres (Supabase/Neon) behind new Functions.
Keep the data model small: `User`, `Business`, `Listing`, `Item`, `Booking`, `Notification`. The browser data model in
`st.tks`, `st.alog`, `st.nt` and the listing payload (`listingPayload()` in `features/builder.js`) already map to these tables.

## Stage 4 — Native apps and notifications
- `capacitor.config.json` is ready: `npm i -D @capacitor/core @capacitor/cli`, `npx cap add android`, `npx cap sync`, then build in Android Studio/Xcode with the `mobile-ma` build.
- PWA manifest and service worker for offline use and installability.
- Push notifications need a stored device token, so they come with Stage 3.

## Engineering debt to schedule
- Move to TypeScript module by module (start with `core/` and `server/`).
- Replace string templates with small components (Lit or Preact) feature by feature, starting with the booking flow; keep `data-*` delegation until then.
- Split `features/flow.js`, `features/builder.js` and `features/landing.js` (largest modules).
- Replace the jsdom end-to-end tests with Playwright once there is a deployed preview URL.
