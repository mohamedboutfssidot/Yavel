// features/favorites.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {$} from '../core/dom.js';
import {t, tt} from '../core/i18n.js';
import {st} from '../core/market.js';
import {R} from '../core/runtime.js';
import {C} from '../data/catalog.js';
import {artS, list, mono} from './cards.js';
import {favList, recList} from './ranking.js';

export function rec(){const all=recList(),F=st.rv,cs=C.filter(c=>all.some(x=>x.s.c===c.id)),l=all.filter(x=>!F.cat||x.s.c===F.cat);
 return `<button class="m" data-tab="home" style="padding:4px 0">${t('back')}</button><h1>${t('recommended')}</h1><p class="m">${all.length} ${t('services')}, ${t('by_quality')}</p><p class="m" style="margin:10px 0 0;line-height:1.5">${t('rec_note')}</p>
 <div class="chips"><button class="chip ${!F.cat?'on':''}" data-rcat="">${t('all')} ${all.length}</button>${cs.map(c=>`<button class="chip ${F.cat===c.id?'on':''}" data-rcat="${c.id}">${tt(c.n)} ${all.filter(x=>x.s.c===c.id).length}</button>`).join('')}</div><div style="margin-top:12px">${list(l.slice(0,F.n),t('no_active'))}${l.length>F.n?`<button class="btn2" data-rmore>${t('more')} (${l.length-F.n})</button>`:''}</div>`}

export function fav(){const F=st.fv,all=favList(),cs=C.filter(c=>all.some(x=>x.s.c===c.id)),top=favList('use').slice(0,6);
 return `<h1>${t('fav_t')}</h1><p class="m">${all.length} ${t('saved_n')}</p><input class="in" id="fq" placeholder="${t('fav_ph')}" value="${F.q}" autocomplete="off">
 ${F.q||F.cat?'':`<h2>${t('most_used')}</h2><div class="hs">${top.map(x=>`<button class="hc" style="width:170px" data-open="${x.s.id}"><div class="a" style="height:84px">${artS(x.s)}${mono(x.s)}</div><div class="cb"><b style="font-size:14px">${x.s.n}</b><div class="m">${st.uc[x.s.id]} ${t('opens')}</div></div></button>`).join('')}</div>`}
 <h2>${t('all_fav')}</h2><div class="chips" style="padding-top:0">${[['use','s_use'],['rec','s_rec'],['az','s_az']].map(o=>`<button class="chip ${F.sort===o[0]?'on':''}" data-sort="${o[0]}">${t(o[1])}</button>`).join('')}</div>
 <div class="chips"><button class="chip ${!F.cat?'on':''}" data-fcat="">${t('all')} ${all.length}</button>${cs.map(c=>`<button class="chip ${F.cat===c.id?'on':''}" data-fcat="${c.id}">${tt(c.n)} ${all.filter(x=>x.s.c===c.id).length}</button>`).join('')}</div><div id="fres" style="margin-top:12px"></div>`}

export function fres(){const F=st.fv,l=favList(F.sort,F.cat,F.q.trim());$('fres').innerHTML=list(l.slice(0,F.n),t('no_fav_res'))+(l.length>F.n?`<button class="btn2" data-more>${t('more')} (${l.length-F.n})</button>`:'')}

export const vw=x=>Math.round((150+(x.id*37%400)+st.uc[x.id]*3)*R.CFG.scale);

export const fvn=x=>8+(x.id*11%60)+(st.favs.has(x.id)?1:0);
