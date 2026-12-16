// features/agent.js: a small, controlled way for AI agents to use Yavel.
// Rules: agents can read, and they can only PROPOSE actions. The user approves in Yavel. Payments are never supported.
import {esc} from '../core/dom.js';
import {t, tt} from '../core/i18n.js';
import {ic2} from '../core/icons.js';
import {st} from '../core/market.js';
import {R} from '../core/runtime.js';
import {LSget, LSset, act, sv} from '../core/state.js';
import {C, ensureP, hasOffer, offerPct} from '../data/catalog.js';
import {acList, selTx} from './service.js';

const KEY = 'yavel-agent', TTL = 15 * 60 * 1000, MAX_PENDING = 3, RATE = 30;
export const AG_ACTIONS = ['favorite', 'call', 'directions', 'whatsapp', 'book', 'order'];
const NORM = {dir: 'directions', wa: 'whatsapp', call: 'call', book: 'book', order: 'order'};

export const AG = (() => {
  let d = {};
  try { d = JSON.parse(LSget(KEY) || '{}'); } catch (e) { d = {}; }
  return Object.assign({on: false, scopes: {read: true, favorites: true, prepare: true}, auto: false, log: [], props: [], seq: 1}, d, {scopes: Object.assign({read: true, favorites: true, prepare: true}, d.scopes || {}, {read: true})});
})();
const save = () => { AG.log = AG.log.slice(0, 40); AG.props = AG.props.slice(0, 30); LSset(KEY, JSON.stringify(AG)); };
const err = (code, message) => ({error: code, message: message || code});
const nowt = () => Date.now();

export const AG_TOOLS = [
  {name: 'search_services', scope: 'read', description: 'Search services. Results are ranked by the stars users give, then by distance.',
    input_schema: {type: 'object', properties: {query: {type: 'string'}, category: {type: 'string', enum: C.map(c => c.id)}, open_now: {type: 'boolean'}, max_distance: {type: 'number', description: 'km (miles in the US market)'}, min_stars: {type: 'number'}, with_offers: {type: 'boolean'}, limit: {type: 'integer', minimum: 1, maximum: 20}}}},
  {name: 'get_service', scope: 'read', description: 'Full record of one service: information, products, offers and the actions that exist for it.',
    input_schema: {type: 'object', required: ['id'], properties: {id: {type: 'integer'}}}},
  {name: 'list_favorites', scope: 'favorites', description: "The user's favorite services.", input_schema: {type: 'object', properties: {}}},
  {name: 'propose_action', scope: 'prepare', description: 'Ask the user to approve an action. Nothing happens until the user approves it in Yavel. Payments are not supported.',
    input_schema: {type: 'object', required: ['id', 'action'], properties: {id: {type: 'integer'}, action: {type: 'string', enum: AG_ACTIONS}, products: {type: 'array', items: {type: 'integer'}, description: 'product indexes from get_service (needed for book and order)'}, note: {type: 'string', maxLength: 140}}}},
  {name: 'get_proposal', scope: 'read', description: 'Status of a proposal: pending, approved, declined or expired.', input_schema: {type: 'object', required: ['proposal_id'], properties: {proposal_id: {type: 'string'}}}}
];

const brief = s => ({id: s.id, name: s.n, category: s.c, stars: s.r, reviews: s.rv || 0, distance: s.d, open: !!s.o, sponsored: !!s.sp, offer_pct: hasOffer(s) ? offerPct(s) : 0});
const acts = s => ['favorite', ...new Set(acList(s).map(k => NORM[k]).filter(Boolean))];
const refresh = () => { for (const p of AG.props) if (p.status === 'pending' && nowt() - p.t > TTL) p.status = 'expired'; };
const pending = () => { refresh(); return AG.props.filter(p => p.status === 'pending'); };
export const pendingProps = pending;

const impl = {
  search_services(a) {
    const q = String(a.query || '').toLowerCase().split(/\s+/).filter(Boolean), cn = id => ((C.find(c => c.id === id) || {}).n);
    let l = act().filter(s => (!a.category || s.c === a.category) && (!a.open_now || s.o) && (a.max_distance == null || s.d <= a.max_distance) && (a.min_stars == null || s.r >= a.min_stars) && (!a.with_offers || hasOffer(s)));
    if (q.length) l = l.filter(s => { const hay = (s.n + ' ' + s.c + ' ' + tt(cn(s.c) || '')).toLowerCase(); return q.some(w => hay.includes(w)); });
    l = l.sort((x, y) => (y.r - x.r) || (x.d - y.d)).slice(0, Math.min(20, Math.max(1, +a.limit || 8)));
    return {results: l.map(brief), ranking: 'stars given by users, then distance'};
  },
  get_service(a) {
    const s = sv(+a.id); if (!s) return err('not_found');
    ensureP(s); const L = s.items || [], x = s.x || {};
    return Object.assign(brief(s), {address: x.addr || '', phone: x.phone || '', languages: x.lg || [], payment_at_partner: x.py || [], actions: acts(s),
      products: L.map((p, i) => ({index: i, name: p[0], price: p[1], old_price: p[8] || null, discount_pct: p[9] || 0, description: p[2] || '', available: !p[6]})), needs_products_for: selTx(s) ? ['book', 'order'] : []});
  },
  list_favorites() { return {favorites: [...st.favs].map(sv).filter(Boolean).map(brief)}; },
  propose_action(a, origin) {
    const s = sv(+a.id); if (!s) return err('not_found');
    if (!AG_ACTIONS.includes(a.action)) return err('unsupported_action', 'Payments and other actions are not supported.');
    const scope = a.action === 'favorite' ? 'favorites' : 'prepare';
    if (!AG.scopes[scope]) return err('scope_denied', 'The user has not allowed this permission.');
    ensureP(s);
    if (!acts(s).includes(a.action)) return err('action_unavailable');
    let idx = [];
    if (a.action === 'book' || a.action === 'order') {
      if (!s.o) return err('service_closed', 'The service is closed right now.');
      const L = s.items || [];
      idx = [...new Set((a.products || []).filter(i => Number.isInteger(i) && L[i] && !L[i][6]))];
      if (selTx(s) && !idx.length) return err('products_required', 'Choose product indexes from get_service.');
    }
    if (pending().length >= MAX_PENDING) return err('too_many_pending', 'Wait for the user to answer the open requests.');
    if (pending().some(p => p.sid === s.id && p.action === a.action)) return err('duplicate');
    const p = {id: 'p' + (AG.seq++), sid: s.id, name: s.n, action: a.action, products: idx, note: String(a.note || '').slice(0, 140), agent: String(origin || 'Agent').slice(0, 40), status: 'pending', t: nowt()};
    AG.props.unshift(p);
    if (AG.auto && a.action === 'favorite') { agApprove(p.id, 'auto'); return {proposal_id: p.id, status: 'approved', note: 'Auto-approved by the user setting (favorites only).'}; }
    return {proposal_id: p.id, status: 'pending_user_approval', expires_in_s: TTL / 1000};
  },
  get_proposal(a) { refresh(); const p = AG.props.find(x => x.id === a.proposal_id); return p ? {proposal_id: p.id, status: p.status, action: p.action, service_id: p.sid} : err('not_found'); }
};

const summary = (name, a, r) => r.error ? `${name}: ${r.error}` : name === 'search_services' ? `search "${a.query || a.category || ''}": ${r.results.length}` : name === 'propose_action' ? `${a.action} ${(sv(+a.id) || {}).n || ''}: ${r.status}` : name + (a && a.id ? ' #' + a.id : '');

export function agentCall(name, args, origin) {
  refresh();
  const tool = AG_TOOLS.find(x => x.name === name); if (!tool) return err('unknown_tool');
  if (!AG.on) return err('agents_disabled', 'The user has not enabled AI agents in Yavel Settings.');
  if (!AG.scopes[tool.scope]) return err('scope_denied', 'The user has not allowed this permission.');
  R.agentCalls = (R.agentCalls || []).filter(x => nowt() - x < 60000);
  if (R.agentCalls.length >= RATE) return err('rate_limited');
  R.agentCalls.push(nowt());
  let r; try { r = impl[name](args || {}, origin); } catch (e) { r = err('invalid_arguments'); }
  AG.log.unshift({t: nowt(), tool: name, ok: !r.error, text: summary(name, args || {}, r), agent: String(origin || 'Agent').slice(0, 40)});
  save();
  return r;
}

export function agApprove(pid, by) {
  refresh(); const p = AG.props.find(x => x.id === pid); if (!p || p.status !== 'pending') return null;
  p.status = 'approved'; p.by = by || 'user';
  if (p.action === 'favorite') st.favs.add(p.sid);
  else if (p.action === 'book' || p.action === 'order') { R.CART[p.sid] = Object.fromEntries(p.products.map(i => [i, 1])); st.detail = p.sid; R.sinfo = false; }
  else { st.detail = p.sid; R.sinfo = true; }
  AG.log.unshift({t: nowt(), tool: 'approval', ok: true, text: `${p.action} ${p.name}: approved`, agent: by === 'auto' ? 'auto' : 'you'});
  save(); return p;
}
export function agDecline(pid) { const p = AG.props.find(x => x.id === pid); if (!p || p.status !== 'pending') return null; p.status = 'declined'; AG.log.unshift({t: nowt(), tool: 'approval', ok: true, text: `${p.action} ${p.name}: declined`, agent: 'you'}); save(); return p; }
export const agentSet = (k, v) => { if (k === 'on') AG.on = v; else if (k === 'auto') AG.auto = v; else if (k in AG.scopes && k !== 'read') AG.scopes[k] = v; save(); };
export const agentClear = () => { AG.log = []; AG.props = AG.props.filter(p => p.status === 'pending'); save(); };

// A scripted agent, to show the full loop without an external assistant.
export function demoAgent() {
  const who = 'Demo assistant';
  const r = agentCall('search_services', {category: 'health', open_now: true, limit: 3}, who);
  const top = r.results && r.results[0]; if (!top) return;
  const sv_ = agentCall('get_service', {id: top.id}, who);
  agentCall('propose_action', {id: top.id, action: 'favorite', note: 'Best rated open health service near you.'}, who);
  const need = (sv_.needs_products_for || []).includes('book');
  agentCall('propose_action', need ? {id: top.id, action: 'book', products: [0], note: 'First consultation, as you asked.'} : {id: top.id, action: 'directions'}, who);
}

export const ACTL = {favorite: 'ag_a_favorite', call: 'ag_a_call', directions: 'ag_a_directions', whatsapp: 'ag_a_whatsapp', book: 'ag_a_book', order: 'ag_a_order'};
export const agReq = p => `<div class="ag-req" role="group" aria-label="${t('ag_req')}"><div class="ag-rh">${ic2('bolt', 18)}<b>${esc(p.agent)}</b><span class="m">${t('ag_wants')}</span></div><p class="ag-rt"><b>${t(ACTL[p.action])}</b> ${esc(p.name)}${p.products.length ? ` <span class="m">(${p.products.length})</span>` : ''}</p>${p.note ? `<p class="m">${esc(p.note)}</p>` : ''}<div class="ag-ra"><button class="btn2" data-agno="${p.id}">${t('ag_decline')}</button><button class="btn" data-agok="${p.id}">${t('ag_approve')}</button></div></div>`;

// Exposed to agents running in the page: window.yavelAgent, and WebMCP when the browser provides it.
export const AG_MANIFEST = {name: 'Yavel', version: '1', description: 'Discover, rank by user stars, and open services. Agents read, and propose actions the user approves.', control: {read: 'allowed when the user enables AI agents', write: 'proposals only, approved by the user', payments: 'never', expiry_minutes: TTL / 60000, max_pending: MAX_PENDING, rate_per_minute: RATE},
  tools: AG_TOOLS.map(({name, description, scope, input_schema}) => ({name, description, scope, input_schema}))};
if (typeof window !== 'undefined') {
  window.yavelAgent = {manifest: AG_MANIFEST, call: (name, args) => agentCall(name, args, 'In-page agent')};
  try {
    const mc = typeof navigator !== 'undefined' && navigator.modelContext;
    if (mc && mc.registerTool) AG_TOOLS.forEach(tl => mc.registerTool({name: tl.name, description: tl.description, inputSchema: tl.input_schema, execute: async args => ({content: [{type: 'text', text: JSON.stringify(agentCall(tl.name, args, 'WebMCP agent'))}]})}));
  } catch (e) { /* the browser does not support WebMCP */ }
}
