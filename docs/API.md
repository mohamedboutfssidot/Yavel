# Back-end API (Cloudflare Pages Functions)

All endpoints return JSON. Errors are `{ "error": "<code>" }` with the matching HTTP status.
Cross-origin calls are rejected unless the origin is in `ALLOWED_ORIGINS`.

## GET /api/health
`200 { "ok": true, "ai": boolean, "mail": boolean, "version": "0.9.0" }`

## POST /api/ai
Proxy to the Anthropic Messages API. Limits: 20 requests / 10 min / IP, prompt ≤ 12 000 characters, ≤ 3 images (jpeg, png, webp, gif).
```json
{ "task": "json", "tier": "default", "prompt": "…", "images": [{ "media_type": "image/webp", "data": "<base64>" }] }
```
`task: "text"` → `{ "text": "…" }`; `task: "json"` → `{ "json": <value> }`.
Errors: `503 ai_unavailable` (no key), `429 rate_limited`, `502 bad_ai_output | ai_upstream_error`, `504 ai_timeout`, `400/413/415` for invalid input.

## POST /api/booking
Forwards a confirmed booking, order or payment to the platform inbox (`NOTIFY_TO`). Nothing is stored.
```json
{ "ref": "AB12-CD34", "kind": "book|order|pay", "market": "ma|us",
  "service": { "id": 4, "name": "Golden Gate Suites" },
  "items": [{ "n": "Deluxe room", "q": 1, "p": 120 }], "total": 120, "due": 0,
  "when": "Tue, Dec 1", "guests": 2, "mode": "", "address": "",
  "contact": { "name": "Alex", "phone": "4155550100" }, "notes": "" }
```
Response: `{ "ok": true, "ref": "AB12-CD34", "delivered": boolean }`. 30 requests / 10 min / IP.

## POST /api/listings
A listing created in the builder, sent for moderation (JSON attached to the e-mail). ≤ 120 KB, 5 requests / hour / IP.
Response: `{ "ok": true, "ref": "L-XXXX", "delivered": boolean }`.
Approved listings are added to `src/markets/<market>.js` and published with the next deploy.
