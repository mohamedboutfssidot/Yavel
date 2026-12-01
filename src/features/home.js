// features/home.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {WEB} from '../core/config.js';
import {esc} from '../core/dom.js';
import {t, tt} from '../core/i18n.js';
import {CHEV, SRCH, ic} from '../core/icons.js';
import {st} from '../core/market.js';
import {R} from '../core/runtime.js';
import {CITYFULL, act, isPro, sv} from '../core/state.js';
import {C} from '../data/catalog.js';
import {artS, list, meta, mono, rate} from './cards.js';
import {favList, recList} from './ranking.js';
import {twCur} from './rotator.js';
import {CI} from './search.js';

export function homeWelcome(){const n=(st.user.name||'').split(' ')[0]||'there';
 return `<div class="wcm"><span class="m">${CITYFULL}</span><h1>${t('wc_hi')} ${esc(n)}</h1><p class="m">${act().length} ${t('wc_sub')} ${C.length} ${t('wc_near')}</p><div class="chips wrap" style="padding:10px 0 0">${C.map(c=>`<button class="chip" data-gocat="${c.id}" style="display:inline-flex;align-items:center;gap:6px">${ic(CI[c.id]+'-outline',16)}${tt(c.n)}</button>`).join('')}</div></div>`}

export function homeSide(){const rec=st.recent.filter(i=>sv(i)).slice(0,4),al=st.nt.slice(0,3);
 const row=(ic0,a,b,attr)=>`<button class="li hsr" ${attr}><span class="gsb">${ic(ic0,18)}</span><span style="flex:1;min-width:0;text-align:start"><b style="color:var(--t1)">${a}</b><br><span class="m">${b}</span></span>${CHEV}</button>`;
 return `${isPro()?`<div class="hsc"><h3>${t('hs_qa')}</h3>${row('stats-chart-outline',t('g_studio'),t('ps_sub'),'data-tab="studio"')}${row('create-outline',t('pt_cta'),t('add_sub').split('.')[0],'data-newadd')}</div>`:''}
 <div class="hsc"><h3>${t('recent_o')}</h3>${rec.length?rec.map(i=>{const x=sv(i);return `<button class="li hsr" data-open="${x.id}"><span class="a gsa">${artS(x)}${mono(x)}</span><span style="flex:1;min-width:0;text-align:start"><b style="color:var(--t1)">${x.n}</b><br><span class="m">${meta(x)}</span></span></button>`}).join(''):`<p class="m">${t('no_hist')}</p>`}</div>
 <div class="hsc"><div class="row"><h3 style="margin:0">${t('notif_t')}</h3><button class="m" data-tab="notif" style="padding:4px 0">${t('see_all')}</button></div>${al.map((n,i)=>`<button class="li hsr" data-notif="${i}"><span style="flex:1;min-width:0;text-align:start;${n.r?'':'color:var(--t1)'}">${tt(n.m)}<br><span class="m">${t(n.w)}</span></span></button>`).join('')}</div>`}

export function home(){const rc=recList(),fv=favList().slice(0,4);
 return `${WEB?homeWelcome():''}<button class="sb" data-search aria-label="${t('search_ph')}">${SRCH}<span class="ph"><span class="tw">${twCur()}</span></span><span class="sbk">${ic('options-outline',20)}</span></button>
 <div class="hg"><div class="hgl"><button class="row" data-tab="rec" style="width:100%"><h2>${t('recommended')}</h2><span class="m">${t('see_all')} (${rc.length})</span></button><p class="m" style="margin:-4px 0 10px">${t('rec_sub')}</p><div class="rcw"><button class="rcb rcp" data-rstep="-1" aria-label="${t('prev')}">${ic('arrow-forward-outline',20)}</button><button class="rcb rcn" data-rstep="1" aria-label="${t('next')}">${ic('arrow-forward-outline',20)}</button><div class="hs rcar" id="rcar" tabindex="0" role="region" aria-roledescription="carousel" aria-label="${t('recommended')}">${rc.slice(0,10).map(x=>`<button class="hc" data-open="${x.s.id}"><div class="a">${artS(x.s)}${mono(x.s)}</div><div class="cb"><b>${x.s.n}</b><div class="m">${rate(x.s)}</div><div class="m">${meta(x.s)}</div>${x.s.sp?`<div style="margin-top:4px"><span class="tag">${t('sponsored')}</span></div>`:''}</div></button>`).join('')}</div></div><div class="rdots" id="rdots" style="--rcms:${R.RC_MS}ms">${rc.slice(0,10).map((_,i)=>`<button data-rgo="${i}" aria-label="${i+1}"><i class="${i===0?'on':''}"></i></button>`).join('')}<button class="rcpp" data-rpp aria-label="${t('pause')}" aria-pressed="false"><span></span><span></span></button></div>
 <button class="row" data-tab="fav" style="width:100%"><h2>${t('favs')}</h2><span class="m">${t('see_all')} (${st.favs.size})</span></button><p class="m" style="margin:-4px 0 10px">${t('most_sub')}</p>${list(fv,t('no_fav'))}<p class="m">${t('demo')}</p></div>${WEB?`<div class="hgr">${homeSide()}</div>`:''}</div>`}
