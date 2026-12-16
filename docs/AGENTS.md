# AI agents on Yavel

Goal: let an AI assistant do useful things on Yavel, in a way that is easy to explain and hard to misuse.

## The model, in four rules
1. **Off by default.** The user turns AI agents on in Settings, AI agents.
2. **Agents read, and propose.** They can search and read services. To do anything else they create a *proposal*.
3. **The user approves in Yavel.** A proposal does nothing until the user taps Approve. Proposals expire after 15 minutes, at most 3 can be pending, and there are at most 30 calls per minute.
4. **Never payments.** Yavel does not process payments, so agents cannot pay either. Booking and ordering end on the user's own confirmation step.

Every call is listed in Settings, AI agents, Recent activity.

## Tools
| Tool | Scope | What it does |
|---|---|---|
| `search_services` | read | Filters: query, category, open_now, max_distance, min_stars, with_offers, limit. Ranked by the stars users give, then distance. |
| `get_service` | read | Information, products (with old price and discount), offers, available actions. |
| `list_favorites` | favorites | The user's favorites. |
| `propose_action` | prepare / favorites | `favorite`, `call`, `directions`, `whatsapp`, `book`, `order`. `book` and `order` need product indexes from `get_service` and an open service. |
| `get_proposal` | read | `pending`, `approved`, `declined`, `expired`. |

Errors are explicit: `agents_disabled`, `scope_denied`, `not_found`, `unsupported_action`, `action_unavailable`, `service_closed`, `products_required`, `too_many_pending`, `duplicate`, `rate_limited`.

Permissions the user can switch: manage favorites, prepare bookings and orders, and an optional auto-approve for favorites only.

## What approval does
- `favorite`: adds the favorite.
- `book` / `order`: preselects the products and opens the booking or order flow. The user still completes and confirms it.
- `call` / `directions` / `whatsapp`: opens the service information, where the action is one tap.

## How an agent connects
- In the page: `window.yavelAgent.call(tool, args)`; `window.yavelAgent.manifest` lists the tools and the rules.
- WebMCP: when the browser provides `navigator.modelContext`, the same tools are registered automatically.
- Description for crawlers and agents: `/.well-known/yavel-agent.json` and `/llms.txt`.
- A server API is planned for the Partner API phase. It will use the same tools, scopes and approval rule.

## Try it without an external agent
Settings, AI agents, Allow AI agents, then Try a demo agent. The demo runs a search, reads the best open health service and proposes a favorite and a booking. The requests appear in Settings and at the top of Notifications.
