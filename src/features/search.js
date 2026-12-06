// features/search.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {$, esc} from '../core/dom.js';
import {t, tt} from '../core/i18n.js';
import {CHEV, SRCH, ic, ic2} from '../core/icons.js';
import {st} from '../core/market.js';
import {act, cat} from '../core/state.js';
import {C, PQ} from '../data/catalog.js';
import {art, list, secHead} from './cards.js';
import {rank} from './ranking.js';

export function search(){const F=[['o','f_open'],['n','f_near'],['t','f_top']];
 return `<button class="m" data-tab="home" style="padding:4px 0">${t('back')}</button><h1>${t('search_t')}</h1><div class="sf">${SRCH}<input class="in" id="q" placeholder="${t('ph2')}" value="${esc(st.q)}" autocomplete="off" autocapitalize="off" enterkeyhint="search"><button class="qc" id="qc" data-qclear aria-label="${t('qclear')}" ${st.q?'':'hidden'}>${ic('close-circle',20)}</button></div><div class="chips">${F.map(f=>`<button class="chip ${st.fl[f[0]]?'on':''}" data-fl="${f[0]}">${t(f[1])}</button>`).join('')}</div><div id="res" style="margin-top:12px"></div>`}

export function sugg(){const rec=st.hist.length?`<h3 class="sh3">${ic('time-outline',16)}${t('recent_s')}</h3><div class="chips wrap">${st.hist.map(h=>`<button class="chip" data-pq="${esc(h)}">${esc(h)}</button>`).join('')}</div>`:'';
 return rec+`<h3 class="sh3">${ic('trending-up-outline',16)}${t('popular')}</h3><div class="chips wrap">${PQ.map(q=>`<button class="chip" data-pq="${q[1]}">${tt(q[2])}</button>`).join('')}</div><h3 class="sh3">${ic('grid-outline',16)}${t('cats_t')}</h3><div class="chips wrap">${C.map(c=>`<button class="chip" data-gocat="${c.id}" style="display:inline-flex;align-items:center;gap:6px">${ic(CI[c.id]+'-outline',16)}${tt(c.n)}</button>`).join('')}</div>`}

export function res(){const q=st.q.trim();if(!q&&!st.fl.o&&!st.fl.n&&!st.fl.t){$('res').innerHTML=sugg();return}
 const l=rank(q,null,1);$('res').innerHTML=`<p class="m" style="margin-bottom:10px">${l.length} ${l.length===1?t('result'):t('results')}, ${t('by_rel')}</p>`+list(l.slice(0,30),t('no_res'))+(l.length>30?`<p class="m">${t('first30')}</p>`:'')}

export const CI={transport:'car',food:'restaurant',hotel:'bed',travel:'airplane',fuel:'water',health:'medkit',shopping:'bag-handle',beauty:'flower',fun:'film',home:'hammer'};

export function cats(){
  if(st.cc){const c=cat(st.cc),l=rank('',st.cc,1).sort((a,b)=>b.s.sp-a.s.sp),F=[['o','f_open','time-outline'],['n','f_near','location-outline'],['t','f_top','trending-up-outline']],n=act().filter(s=>s.c===c.id).length;
   return `<button class="ctg-back" data-cc="">${CHEV}${t('back')}</button><div class="bt w ctg-hero" style="pointer-events:none"><div class="a">${art(c.id,-1)}</div><span class="bi">${ic(CI[c.id]+'-outline',24)}</span><span class="bn"><b>${tt(c.n)}</b><span>${n} ${t('active')}</span></span></div>
   <div class="nfbar ctg-f" role="group" aria-label="${tt(c.n)}">${F.map(f=>`<button class="nfc ico${st.fl[f[0]]?' on':''}" aria-pressed="${!!st.fl[f[0]]}" data-fl="${f[0]}">${ic(f[2],15)}<span>${t(f[1])}</span></button>`).join('')}</div>
   <p class="m ctg-count">${l.length} ${l.length===1?t('result'):t('results')}</p><div class="ctg-list">${list(l,t('no_active'),'search-outline')}</div>
   <h3 class="sh3 ctg-oh">${ic('grid-outline',16)}${t('cc_other')}</h3><div class="nfbar ctg-o">${C.filter(x=>x.id!==c.id).map(x=>`<button class="nfc ico" data-cc="${x.id}">${ic(CI[x.id]+'-outline',15)}<span>${tt(x.n)}</span></button>`).join('')}</div>`}
  const cnt=Object.fromEntries(C.map(c=>[c.id,act().filter(s=>s.c===c.id).length]));
  return `<div class="pg-h"><div><h1>${t('cats_t')}</h1><p class="m">${C.length} ${t('cats_n')}, ${act().length} ${t('services')}</p></div><button class="pg-badge ctg-find" data-search aria-label="${t('search_ph')}">${SRCH}<b>${t('search_ph')}</b></button></div>
  <div class="bento ctg-bento">${C.map((c,i)=>`<button class="bt ${i%3===0?'w':''}" style="--i:${Math.min(i,10)}" data-cc="${c.id}"><div class="a">${art(c.id,-1)}</div><span class="bi">${ic(CI[c.id]+'-outline',20)}</span><span class="ctg-n">${cnt[c.id]}</span><span class="bn"><b>${tt(c.n)}</b><span>${cnt[c.id]} ${t('services')}</span></span></button>`).join('')}<div class="bt w soon" style="--i:${Math.min(C.length,10)}"><span class="ctg-soon">${ic2('credit-card',22)}</span><span class="bn"><b>${t('payment')}</b><span>${t('soon')}</span></span></div></div>
  ${secHead(t('popular'))}<div class="chips wrap">${PQ.map(q=>`<button class="chip" data-pq="${q[1]}">${tt(q[2])}</button>`).join('')}</div>`}
