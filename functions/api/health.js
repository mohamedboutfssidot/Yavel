import { json, route, options } from '../../server/http.js';
import { mailConfigured } from '../../server/mail.js';

export const onRequestOptions = options;
// GET /api/health -> capabilities of this deployment (the frontend hides features that are not configured)
export const onRequestGet = route(({ env }) =>
  json({ ok: true, ai: Boolean(env.ANTHROPIC_API_KEY), mail: mailConfigured(env), version: '0.9.0' }));
