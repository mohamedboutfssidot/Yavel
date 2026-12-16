import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot } from './helpers/app.mjs';

const call = (app, name, args) => JSON.parse(app.ev(`JSON.stringify(window.yavelAgent.call(${JSON.stringify(name)}, ${JSON.stringify(args || {})}))`));
const fresh = async (market = 'ma') => { const app = await boot({ market, target: 'mobile' }); app.ev('AG.on=false;AG.props=[];AG.log=[];AG.auto=false;AG.scopes.favorites=true;AG.scopes.prepare=true'); return app; };

test('agents: off by default, explicit errors, nothing leaks while disabled', async () => {
  const app = await fresh();
  assert.equal(call(app, 'search_services', {}).error, 'agents_disabled');
  assert.equal(call(app, 'propose_action', { id: 1, action: 'favorite' }).error, 'agents_disabled');
  assert.equal(call(app, 'nope', {}).error, 'unknown_tool');
  assert.deepEqual(app.errors, []);
});

test('agents: search is ranked by stars then distance, with filters', async () => {
  const app = await fresh();
  app.ev("agentSet('on',true)");
  const r = call(app, 'search_services', { category: 'health', open_now: true, limit: 5 });
  assert.ok(r.results.length >= 2 && r.results.length <= 5);
  assert.ok(r.results.every((x) => x.category === 'health' && x.open));
  for (let i = 1; i < r.results.length; i++) assert.ok(r.results[i - 1].stars > r.results[i].stars || (r.results[i - 1].stars === r.results[i].stars && r.results[i - 1].distance <= r.results[i].distance), 'stars desc, then distance');
  const q = call(app, 'search_services', { query: 'pharmacie' });
  assert.ok(q.results.length >= 1 && q.results.every((x) => /pharmac/i.test(x.name) || x.category === 'health'));
  assert.equal(call(app, 'search_services', { min_stars: 4.9, category: 'health' }).results.every((x) => x.stars >= 4.9), true);
  const offers = call(app, 'search_services', { with_offers: true, limit: 20 });
  assert.ok(offers.results.every((x) => x.offer_pct > 0));
});

test('agents: get_service gives products, offers and the allowed actions', async () => {
  const app = await fresh();
  app.ev("agentSet('on',true)");
  const id = call(app, 'search_services', { category: 'health', open_now: true }).results[0].id;
  const s = call(app, 'get_service', { id });
  assert.ok(s.products.length >= 1 && s.actions.includes('favorite'));
  assert.ok(!s.actions.includes('pay'), 'no payment action exists');
  assert.equal(call(app, 'get_service', { id: 999999 }).error, 'not_found');
});

test('agents: they can only propose; the user approves; closed, payments and scopes are refused', async () => {
  const app = await fresh();
  app.ev("agentSet('on',true)");
  const open = call(app, 'search_services', { category: 'health', open_now: true }).results[0];
  const before = app.ev('st.favs.has(' + open.id + ')');
  const p = call(app, 'propose_action', { id: open.id, action: 'favorite' });
  assert.equal(p.status, 'pending_user_approval');
  assert.equal(app.ev('st.favs.has(' + open.id + ')'), before, 'nothing changed before approval');
  assert.equal(call(app, 'get_proposal', { proposal_id: p.proposal_id }).status, 'pending');
  assert.equal(call(app, 'propose_action', { id: open.id, action: 'favorite' }).error, 'duplicate');
  assert.equal(call(app, 'propose_action', { id: open.id, action: 'pay' }).error, 'unsupported_action');
  app.ev("agApprove('" + p.proposal_id + "')");
  assert.equal(app.ev('st.favs.has(' + open.id + ')'), true);
  assert.equal(call(app, 'get_proposal', { proposal_id: p.proposal_id }).status, 'approved');
  // book needs products and an open service
  const closed = JSON.parse(app.ev("JSON.stringify(S.find(x=>!x.o&&acList(x).includes('book')))")).id;
  assert.equal(call(app, 'propose_action', { id: closed, action: 'book', products: [0] }).error, 'service_closed');
  assert.equal(call(app, 'propose_action', { id: open.id, action: 'book' }).error, 'products_required');
  // scopes
  app.ev("agentSet('favorites',false)");
  assert.equal(call(app, 'propose_action', { id: open.id, action: 'favorite' }).error, 'scope_denied');
  assert.equal(call(app, 'list_favorites', {}).error, 'scope_denied');
  assert.deepEqual(app.errors, []);
});

test('agents: pending limit, expiry, decline and the audit log', async () => {
  const app = await fresh();
  app.ev("agentSet('on',true)");
  const l = call(app, 'search_services', { category: 'health', open_now: true, limit: 6 }).results;
  for (let i = 0; i < 3; i++) assert.equal(call(app, 'propose_action', { id: l[i].id, action: 'directions' }).status, 'pending_user_approval');
  assert.equal(call(app, 'propose_action', { id: l[3].id, action: 'directions' }).error, 'too_many_pending');
  app.ev("agDecline(AG.props[0].id)");
  assert.equal(app.ev('AG.props[0].status'), 'declined');
  app.ev('AG.props[1].t=Date.now()-16*60*1000');
  assert.equal(call(app, 'get_proposal', { proposal_id: app.ev('AG.props[1].id') }).status, 'expired');
  assert.ok(app.ev('AG.log.length') >= 4, 'every call is logged');
  app.ev("agentSet('auto',true)");
  const fav = call(app, 'propose_action', { id: l[4].id, action: 'favorite' });
  assert.equal(fav.status, 'approved', 'auto-approve applies to favorites only');
  assert.equal(call(app, 'propose_action', { id: l[5].id, action: 'directions' }).status, 'pending_user_approval');
});

test('agents: approving a booking preselects the products and opens the booking flow', async () => {
  const app = await fresh();
  const { D, click } = app;
  app.ev("agentSet('on',true)");
  const id = call(app, 'search_services', { category: 'health', open_now: true }).results[0].id;
  const s = call(app, 'get_service', { id });
  assert.ok(s.needs_products_for.includes('book'));
  const p = call(app, 'propose_action', { id, action: 'book', products: [0], note: 'First consultation' });
  assert.equal(p.status, 'pending_user_approval');
  app.ev("st.scr='app';st.tab='notif';render()");
  assert.ok(D.querySelector('.ag-req [data-agok]'), 'the request is on top of Notifications');
  click('[data-agok]');
  assert.equal(app.ev('R.CART[' + id + ']["0"]'), 1);
  assert.ok(D.querySelector('#fsheet.on, .fl-body, [data-fl]') || app.ev('!!document.querySelector("#fsheet")'), 'the booking flow is open for the user to confirm');
  assert.deepEqual(app.errors, []);
});

test('agents: settings page, demo agent, approve and decline from the UI', async () => {
  const app = await fresh();
  const { D, click } = app;
  app.ev("st.scr='app';st.tab='settings';st.sp=null;render()");
  assert.ok(D.querySelector('#setlist [data-sp="agents"]'), 'row in Settings');
  click('[data-sp="agents"]');
  assert.ok(D.querySelector('[data-agset="on"]') && D.querySelector('[data-agtry][disabled]'), 'demo disabled while agents are off');
  click('[data-agset="on"]');
  assert.equal(app.ev('AG.on'), true);
  click('[data-agtry]');
  assert.equal(D.querySelectorAll('.ag-req').length, 2, 'the demo agent made two requests');
  assert.ok(D.querySelector('.sx-card .tag'), 'activity log');
  click('[data-agno]');
  assert.equal(D.querySelectorAll('.ag-req').length, 1);
  assert.deepEqual(app.errors, []);
});

test('agents: manifest files match the tools', async () => {
  const man = JSON.parse(fs.readFileSync('public/.well-known/yavel-agent.json', 'utf8'));
  const app = await fresh();
  const names = JSON.parse(app.ev('JSON.stringify(window.yavelAgent.manifest.tools.map(t=>t.name))'));
  assert.deepEqual(man.tools.map((t) => t.name), names);
  assert.equal(man.control.payments, 'never');
  assert.match(fs.readFileSync('public/llms.txt', 'utf8'), /never pay|can never pay/i);
});
