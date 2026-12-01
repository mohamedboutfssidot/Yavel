// Shared helpers for the stateless backend (Cloudflare Pages Functions). No database, no global state
// except a best-effort in-memory rate limiter (use a Cloudflare rate-limiting rule for hard limits).

export class HttpError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });

/** CORS: same-origin requests always pass; other origins must be listed in ALLOWED_ORIGINS (comma separated). */
export function corsHeaders(request, env) {
  const origin = request.headers.get('origin');
  if (!origin) return {};
  const self = new URL(request.url).origin;
  const allowed = String((env && env.ALLOWED_ORIGINS) || '').split(',').map(s => s.trim()).filter(Boolean);
  if (origin !== self && !allowed.includes(origin)) throw new HttpError(403, 'origin_not_allowed');
  return {
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'content-type',
    vary: 'origin',
  };
}

export async function readJson(request, maxBytes) {
  const type = request.headers.get('content-type') || '';
  if (!type.includes('application/json')) throw new HttpError(415, 'json_required');
  const text = await request.text();
  if (text.length > maxBytes) throw new HttpError(413, 'payload_too_large');
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new HttpError(400, 'invalid_json');
  }
}

const hits = new Map();
/** Best-effort limiter per client IP and bucket. Returns normally or throws a 429. */
export function rateLimit(request, bucket, limit, windowMs, now = Date.now()) {
  const ip = request.headers.get('cf-connecting-ip') || 'local';
  const key = `${bucket}:${ip}`;
  const list = (hits.get(key) || []).filter(t => now - t < windowMs);
  if (list.length >= limit) throw new HttpError(429, 'rate_limited');
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear(); // keep memory bounded
}
export const resetRateLimits = () => hits.clear();

/** Wraps a handler: CORS, error mapping, JSON responses. */
export const route = (fn) => async (ctx) => {
  let extra = {};
  try {
    extra = corsHeaders(ctx.request, ctx.env);
    const out = await fn(ctx);
    return out instanceof Response ? out : json(out, 200, extra);
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.code }, e.status, extra);
    console.error('unhandled error', e && e.message);
    return json({ error: 'server_error' }, 500, extra);
  }
};

export const options = async (ctx) => {
  try {
    return new Response(null, { status: 204, headers: corsHeaders(ctx.request, ctx.env) });
  } catch (e) {
    return json({ error: 'origin_not_allowed' }, 403);
  }
};
