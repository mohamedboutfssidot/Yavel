// Thin client for the stateless backend (Cloudflare Pages Functions under /api).
// No database: the browser keeps user data (see persist.js); the backend only talks to third parties.
// VITE_API_BASE can point to another origin (e.g. a Worker); empty = same origin.
const BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');

let healthPromise = null;

/** Capabilities of the backend: { ok, ai, mail } or null when no backend is reachable (static hosting, offline, tests). */
export function backendHealth() {
  if (!healthPromise) {
    healthPromise = (typeof fetch === 'function'
      ? fetch(`${BASE}/api/health`, { headers: { accept: 'application/json' } })
          .then(r => (r.ok ? r.json() : null))
          .catch(() => null)
      : Promise.resolve(null));
  }
  return healthPromise;
}

export async function postJSON(path, body, { signal } = {}) {
  const r = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
  let data = null;
  try { data = await r.json(); } catch (e) { /* empty body */ }
  if (!r.ok) {
    const code = r.status === 429 ? 'rate_limited' : r.status === 503 ? 'unavailable' : 'failed';
    const err = new Error((data && data.error) || `HTTP ${r.status}`);
    err.code = code;
    throw err;
  }
  return data;
}

/** Fire-and-forget: forward a confirmed booking/order/payment to the platform inbox. Never throws. */
export async function sendBooking(payload) {
  try {
    const h = await backendHealth();
    if (!h || !h.mail) return false;
    await postJSON('/api/booking', payload);
    return true;
  } catch (e) { return false; }
}

/** Fire-and-forget: submit a new listing for moderation. Never throws. */
export async function sendListing(listing) {
  try {
    const h = await backendHealth();
    if (!h || !h.mail) return false;
    await postJSON('/api/listings', listing);
    return true;
  } catch (e) { return false; }
}
