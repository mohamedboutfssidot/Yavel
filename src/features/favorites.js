// features/favorites.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {$} from '../core/dom.js';
import {t, tt} from '../core/i18n.js';
import {SRCH, ic, ic2} from '../core/icons.js';
import {st} from '../core/market.js';
import {R} from '../core/runtime.js';
import {C} from '../data/catalog.js';
import {artS, list, mono, secHead} from './cards.js';
import {favList, recList} from './ranking.js';

export function rec(){const all=recList(),F=st.rv,cs=C.filter(c=>all.some(x=>x.s.c===c.id)),l=all.filter(x=>!F.cat||x.s.c===F.cat);
 return `<button class="m" data-tab="home" style="padding:4px 0">${t('back')}</button><h1>${t('recommended')}</h1><p class="m">${all.length} ${t('services')}, ${t('by_quality')}</p><p class="m" style="margin:10px 0 0;line-height:1.5">${t('rec_note')}</p>
 <div class="chips"><button class="chip ${!F.cat?'on':''}" data-rcat="">${t('all')} ${all.length}</button>${cs.map(c=>`<button class="chip ${F.cat===c.id?'on':''}" data-rcat="${c.id}">${tt(c.n)} ${all.filter(x=>x.s.c===c.id).length}</button>`).join('')}</div><div style="margin-top:12px">${list(l.slice(0,F.n),t('no_active'))}${l.length>F.n?`<button class="btn2" data-rmore>${t('more')} (${l.length-F.n})</button>`:''}</div>`}

export function fav(){const F=st.fv,all=favList(),cs=C.filter(c=>all.some(x=>x.s.c===c.id)),top=favList('use').slice(0,6);
  return `<div class="pg-h"><div><h1>${t('fav_t')}</h1><p class="m">${all.length} ${t('saved_n')}</p></div><span class="pg-badge">${ic('heart',16)}<b>${all.length}</b></span></div>
  <label class="fq">${SRCH}<input class="in" id="fq" placeholder="${t('fav_ph')}" value="${F.q}" autocomplete="off"></label>
  ${F.q||F.cat?'':`${secHead(t('most_used'))}<div class="hs fmu">${top.map((x,i)=>`<button class="hc hcs" style="--i:${i}" data-open="${x.s.id}"><div class="a">${artS(x.s)}${mono(x.s)}<span class="rk">${i+1}</span></div><div class="cb"><b>${x.s.n}</b><div class="m">${ic2('bolt',12)}${st.uc[x.s.id]} ${t('opens')}</div></div></button>`).join('')}</div>`}
  ${secHead(t('all_fav'))}<div class="fbar"><div class="fseg" role="group" aria-label="${t('all_fav')}">${[['use','s_use'],['rec','s_rec'],['az','s_az']].map(o=>`<button class="${F.sort===o[0]?'on':''}" aria-pressed="${F.sort===o[0]}" data-sort="${o[0]}">${t(o[1])}</button>`).join('')}</div></div>
  <div class="nfbar fcats"><button class="nfc${!F.cat?' on':''}" aria-pressed="${!F.cat}" data-fcat=""><span>${t('all')}</span><b>${all.length}</b></button>${cs.map(c=>`<button class="nfc${F.cat===c.id?' on':''}" aria-pressed="${F.cat===c.id}" data-fcat="${c.id}"><span>${tt(c.n)}</span><b>${all.filter(x=>x.s.c===c.id).length}</b></button>`).join('')}</div><div id="fres" style="margin-top:12px"></div>`}

export function fres(){const F=st.fv,l=favList(F.sort,F.cat,F.q.trim());$('fres').innerHTML=list(l.slice(0,F.n),t('no_fav_res'),F.q||F.cat?'search-outline':'heart-outline')+(l.length>F.n?`<button class="btn2" data-more>${t('more')} (${l.length-F.n})</button>`:'');const on=document.querySelector('.fcats .nfc.on');if(on&&on.scrollIntoView)on.scrollIntoView({inline:'center',block:'nearest'})}

export const vw=x=>Math.round((150+(x.id*37%400)+st.uc[x.id]*3)*R.CFG.scale);

export const fvn=x=>8+(x.id*11%60)+(st.favs.has(x.id)?1:0);
