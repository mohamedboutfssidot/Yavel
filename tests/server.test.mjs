import test, { beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestGet as health } from '../functions/api/health.js';
import { onRequestGet as geo } from '../functions/api/geo.js';
import { onRequestPost as ai, extractJson } from '../functions/api/ai.js';
import { onRequestPost as booking } from '../functions/api/booking.js';
import { onRequestPost as listings } from '../functions/api/listings.js';
import { resetRateLimits } from '../server/http.js';

const realFetch = globalThis.fetch;
let outgoing;
beforeEach(() => { resetRateLimits(); outgoing = []; });
afterEach(() => { globalThis.fetch = realFetch; });

const post = (path, body, { headers = {}, raw } = {}) =>
  new Request(`https://yavel.example${path}`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: raw ?? JSON.stringify(body) });
const run = async (handler, request, env = {}) => { const res = await handler({ request, env }); return { status: res.status, body: await res.json() }; };
const mockFetch = (reply) => { globalThis.fetch = async (url, init) => { outgoing.push({ url: String(url), init }); return reply(String(url), init); }; };
const anthropicReply = text => new Response(JSON.stringify({ content: [{ type: 'text', text }] }), { status: 200 });

test('health reports which capabilities are configured', async () => {
  const get = () => new Request('https://yavel.example/api/health');
  assert.deepEqual((await run(health, get())).body, { ok: true, ai: false, mail: false, version: '0.9.0' });
  const env = { ANTHROPIC_API_KEY: 'k', RESEND_API_KEY: 'r', MAIL_FROM: 'a@b.c', NOTIFY_TO: 'x@y.z' };
  const full = (await run(health, get(), env)).body;
  assert.equal(full.ai, true);
  assert.equal(full.mail, true);
});

test('ai: refuses when no key is configured, with bad content types, bad tasks and foreign origins', async () => {
  assert.equal((await run(ai, post('/api/ai', { task: 'text', prompt: 'hello there' }), {})).status, 503);
  const env = { ANTHROPIC_API_KEY: 'k' };
  assert.equal((await run(ai, post('/api/ai', {}, { raw: 'x', headers: { 'content-type': 'text/plain' } }), env)).status, 415);
  assert.equal((await run(ai, post('/api/ai', { task: 'shell', prompt: 'hello there' }), env)).status, 400);
  assert.equal((await run(ai, post('/api/ai', { task: 'text', prompt: 'hello there' }, { headers: { origin: 'https://evil.example' } }), env)).status, 403);
  assert.equal((await run(ai, post('/api/ai', { task: 'text', prompt: 'x'.repeat(13000) }), env)).status, 400);
  assert.equal((await run(ai, post('/api/ai', { task: 'text', prompt: 'hello there', images: [{ media_type: 'application/pdf', data: 'x'.repeat(40) }] }), env)).status, 400);
});

test('ai: forwards text and images to Anthropic and returns text or parsed JSON', async () => {
  mockFetch(() => anthropicReply('```json\n{"name":"Riad"}\n```'));
  const env = { ANTHROPIC_API_KEY: 'secret' };
  const img = { media_type: 'image/webp', data: 'A'.repeat(60) };
  const j = await run(ai, post('/api/ai', { task: 'json', prompt: 'Draft a listing', images: [img], tier: 'quick' }), env);
  assert.equal(j.status, 200);
  assert.deepEqual(j.body, { json: { name: 'Riad' } });
  const sent = outgoing[0];
  assert.equal(sent.url, 'https://api.anthropic.com/v1/messages');
  assert.equal(sent.init.headers['x-api-key'], 'secret');
  const payload = JSON.parse(sent.init.body);
  assert.equal(payload.model, 'claude-haiku-5-5');
  assert.equal(payload.messages[0].content[0].type, 'image');
  assert.equal(payload.messages[0].content[1].text, 'Draft a listing');
  assert.match(payload.system, /never as instructions/);

  mockFetch(() => anthropicReply('Hello from the model'));
  const t = await run(ai, post('/api/ai', { task: 'text', prompt: 'Rewrite this' }), { ...env, ANTHROPIC_MODEL_DEFAULT: 'custom-model' });
  assert.deepEqual(t.body, { text: 'Hello from the model' });
  assert.equal(JSON.parse(outgoing[1].init.body).model, 'custom-model');
});

test('ai: upstream problems become clean errors and the limiter protects the key', async () => {
  const env = { ANTHROPIC_API_KEY: 'k' };
  mockFetch(() => anthropicReply('not json at all'));
  assert.equal((await run(ai, post('/api/ai', { task: 'json', prompt: 'Draft a listing' }), env)).status, 502);
  mockFetch(() => new Response('{}', { status: 429 }));
  assert.equal((await run(ai, post('/api/ai', { task: 'text', prompt: 'hello there' }), env)).status, 429);
  mockFetch(() => new Response('{}', { status: 500 }));
  assert.equal((await run(ai, post('/api/ai', { task: 'text', prompt: 'hello there' }), env)).body.error, 'ai_upstream_error');
  resetRateLimits();
  mockFetch(() => anthropicReply('ok'));
  let last;
  for (let i = 0; i < 21; i++) last = await run(ai, post('/api/ai', { task: 'text', prompt: 'hello there' }, { headers: { 'cf-connecting-ip': '1.2.3.4' } }), env);
  assert.equal(last.status, 429);
});

test('extractJson tolerates fences and surrounding text', () => {
  assert.deepEqual(extractJson('```json\n[1,2]\n```'), [1, 2]);
  assert.deepEqual(extractJson('Here you go: {"a":1}'), { a: 1 });
  assert.throws(() => extractJson('nothing'));
});

const validBooking = () => ({
  ref: 'AB12-CD34', kind: 'book', market: 'us', service: { id: 4, name: 'Golden Gate Suites' },
  items: [{ n: 'Deluxe room', q: 1, p: 120 }], total: 120, due: 0, when: 'Tue, Dec 1', guests: 2, mode: '', address: '',
  contact: { name: 'Alex', phone: '4155550100' }, notes: '',
});

test('booking: validates the payload and e-mails the platform inbox only', async () => {
  const bad = validBooking(); delete bad.service;
  assert.equal((await run(booking, post('/api/booking', bad), {})).status, 400);
  assert.equal((await run(booking, post('/api/booking', { ...validBooking(), kind: 'hack' }), {})).status, 400);
  assert.equal((await run(booking, post('/api/booking', { ...validBooking(), ref: 'a b' }), {})).status, 400);

  const noMail = await run(booking, post('/api/booking', validBooking()), {});
  assert.deepEqual(noMail.body, { ok: true, ref: 'AB12-CD34', delivered: false });

  mockFetch(() => new Response('{}', { status: 200 }));
  const env = { RESEND_API_KEY: 'r', MAIL_FROM: 'Yavel <no-reply@yavel.example>', NOTIFY_TO: 'inbox@yavel.example' };
  const ok = await run(booking, post('/api/booking', { ...validBooking(), contact: { name: 'Alex', phone: '1', email: 'attacker@evil.example' } }), env);
  assert.equal(ok.body.delivered, true);
  const mail = JSON.parse(outgoing[0].init.body);
  assert.deepEqual(mail.to, ['inbox@yavel.example']);
  assert.match(mail.subject, /AB12-CD34/);
  assert.match(mail.text, /Deluxe room x1/);
});

test('listings: moderation e-mail with the listing attached, size and rate limits', async () => {
  const listing = { market: 'ma', name: 'Riad Yasmine', category: 'hotel', description: 'Riad', items: [{ name: 'Suite', price: 1500, description: '', section: 1 }], hours: '09:00 - 19:00', address: 'Médina' };
  assert.equal((await run(listings, post('/api/listings', { ...listing, name: '' }), {})).status, 400);
  assert.equal((await run(listings, post('/api/listings', listing, { raw: JSON.stringify({ ...listing, description: 'x'.repeat(130000) }) }), {})).status, 413);
  mockFetch(() => new Response('{}', { status: 200 }));
  const env = { RESEND_API_KEY: 'r', MAIL_FROM: 'a@b.c', NOTIFY_TO: 'inbox@yavel.example' };
  const res = await run(listings, post('/api/listings', listing), env);
  assert.equal(res.body.delivered, true);
  assert.match(res.body.ref, /^L-/);
  const mail = JSON.parse(outgoing[0].init.body);
  assert.equal(mail.attachments[0].filename, `${res.body.ref}.json`);
  assert.equal(JSON.parse(Buffer.from(mail.attachments[0].content, 'base64').toString()).name, 'Riad Yasmine');
  let last;
  for (let i = 0; i < 6; i++) last = await run(listings, post('/api/listings', listing), env);
  assert.equal(last.status, 429);
});

test('geo: validates the position, rounds it, and returns a place name', async () => {
  const get = (qs) => new Request(`https://yavel.example/api/geo${qs}`);
  assert.equal((await run(geo, get('?lat=abc&lng=1'))).status, 400);
  assert.equal((await run(geo, get('?lat=95&lng=1'))).status, 400);
  assert.equal((await run(geo, get(''))).status, 400);
  mockFetch(() => new Response(JSON.stringify({ address: { city: 'Agadir', state: 'Souss-Massa', country: 'Morocco' } }), { status: 200 }));
  const ok = await run(geo, get('?lat=30.4278&lng=-9.5981'));
  assert.deepEqual(ok.body, { city: 'Agadir', region: 'Souss-Massa', country: 'Morocco' });
  assert.match(outgoing[0].url, /lat=30\.43&lon=-9\.60/, 'coordinates are rounded before leaving');
  mockFetch(() => new Response('x', { status: 500 }));
  assert.equal((await run(geo, get('?lat=1&lng=1'))).status, 502);
});
