// Client-side persistence (no database): tickets, action history, action notifications and the
// listings created by the user are kept in localStorage, one entry per market.
import { MARKET_ID, S, st } from './market.js';

const KEY = `yavel:${MARKET_ID}:user:v1`;
let timer = null;

function snapshot() {
  return {
    v: 1,
    tks: st.tks || [],
    alog: st.alog || [],
    nt: (st.nt || []).filter(n => n.ty === 'act'),
    own: S.filter(x => x.own && x.id >= 100 && !x.gen),
  };
}

export function saveUser() {
  try {
    localStorage.setItem(KEY, JSON.stringify(snapshot()));
    return true;
  } catch (e) {
    return false; // quota exceeded or storage unavailable: the app keeps working in memory
  }
}

/** Debounced save, cheap enough to call from render(). */
export function saveUserSoon() {
  if (timer) return;
  timer = setTimeout(() => { timer = null; saveUser(); }, 400);
}

export function loadUser() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return false;
    const j = JSON.parse(raw);
    if (!j || j.v !== 1) return false;
    st.tks = Array.isArray(j.tks) ? j.tks : [];
    st.alog = Array.isArray(j.alog) ? j.alog : [];
    (j.nt || []).forEach(n => {
      if (!st.nt.some(x => x.ty === 'act' && x.ref === n.ref)) st.nt.unshift(n);
    });
    (j.own || []).forEach(x => {
      if (x && typeof x.id === 'number' && !S.some(s => s.id === x.id)) S.push(x);
    });
    return true;
  } catch (e) {
    return false;
  }
}

export function clearUser() {
  try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
}
