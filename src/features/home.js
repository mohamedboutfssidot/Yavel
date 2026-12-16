// features/home.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {ctr} from '../i18n/content.js';
import {money} from './sponsor.js';
import {WEB} from '../core/config.js';
import {esc} from '../core/dom.js';
import {GEO} from '../core/geo.js';
import {t, tt} from '../core/i18n.js';
import {CHEV, SRCH, ic} from '../core/icons.js';
import {st} from '../core/market.js';
import {R} from '../core/runtime.js';
import {CITYFULL, act, isPro, sv} from '../core/state.js';
import {C, FX, hasOffer, ensureP} from '../data/catalog.js';
import {artS, list, meta, mono, rate, secHead, seeAll} from './cards.js';
import {favList, recList} from './ranking.js';
import {twCur} from './rotator.js';
import {CI} from './search.js';

// ---------- Home v2 ----------
// Phone: a vertical feed made for the thumb. Needs first (search, categories), then what is open near you, deals,
// your favorites as quick avatars, and recommendations. Website: a wide dashboard with a big question, a counter of
// what is open now, grids, and a side panel for favorites, recents and notifications.
const openNow=()=>act().filter(s=>s.o).sort((a,b)=>a.d-b.d||b.r-a.r);
const catRail=()=>`<div class="hm-cats" role="list">${C.map((c,i)=>`<button class="hm-cat" role="listitem" style="--i:${i}" data-gocat="${c.id}"><span class="hm-ci">${ic(CI[c.id]+'-outline',24)}</span><span>${tt(c.n)}</span></button>`).join('')}</div>`;
const searchBtn=()=>`<button class="sb" data-search aria-label="${t('search_ph')}">${SRCH}<span class="ph"><span class="tw">${twCur()}</span></span><span class="sbk">${ic('options-outline',20)}</span></button>`;
const nrow=(s,i)=>`<button class="hm-row" style="--i:${i}" data-open="${s.id}"><div class="a">${artS(s)}${mono(s)}</div><div class="cb"><b>${s.n}</b><span class="m">${rate(s)}</span><span class="m">${meta(s)}</span>${s.sp?`<span><span class="tag">${t('sponsored')}</span></span>`:''}</div><span class="hm-st"><i></i>${t('open')}</span></button>`;
const offerCards=()=>act().filter(s=>hasOffer(s)&&s.o&&FX[s.c]).map(s=>{ensureP(s);const i=(s.items||[]).findIndex(x=>x[9]);return i<0?null:{s,x:s.items[i],i}}).filter(Boolean).sort((a,b)=>b.x[9]-a.x[9]||b.s.r-a.s.r).slice(0,8);
const ofc=(o,k)=>`<button class="hm-of${k===0?' big':''}" style="--i:${k}" data-open="${o.s.id}"><div class="hm-ofi">${o.x[3]?`<img class="ph" alt="" loading="lazy" src="${o.x[3]}">`:artS(o.s)}</div><span class="svp-off">-${o.x[9]}%</span><div class="hm-oft"><b>${o.s.n}</b><span>${ctr(o.x[0])}</span><span class="hm-op" dir="ltr"><b>${money(o.x[1])}</b> <s>${money(o.x[8])}</s></span></div></button>`;
export function homeOffers(){const l=offerCards();if(!l.length)return '';return `${secHead(t('svp_offers'),t('hm_offers_s'))}<div class="hm-ofr">${l.map(ofc).join('')}</div>`}
const favAv=()=>{const f=favList().slice(0,8);return f.length?`<div class="hm-favs">${f.map((x,i)=>`<button class="hm-fav${x.s.o?'':' cl'}" style="--i:${i}" data-open="${x.s.id}"><span class="hm-fa">${artS(x.s)}</span><span class="hm-fn">${x.s.n}</span></button>`).join('')}</div>`:`<div class="empty hm-fe"><span class="ic">${ic('heart-outline',22)}</span>${t('no_fav')}</div>`};
const recCarousel=rc=>`${secHead(t('recommended'),t('rec_sub'),seeAll('rec',rc.length))}<div class="rcw"><button class="rcb rcp" data-rstep="-1" aria-label="${t('prev')}">${ic('arrow-forward-outline',20)}</button><button class="rcb rcn" data-rstep="1" aria-label="${t('next')}">${ic('arrow-forward-outline',20)}</button><div class="hs rcar" id="rcar" tabindex="0" role="region" aria-roledescription="carousel" aria-label="${t('recommended')}">${rc.slice(0,10).map((x,i)=>`<button class="hc" style="--i:${i}" data-open="${x.s.id}"><div class="a">${artS(x.s)}${mono(x.s)}</div><div class="cb"><b>${x.s.n}</b><div class="m">${rate(x.s)}</div><div class="m">${meta(x.s)}</div>${x.s.sp?`<div style="margin-top:4px"><span class="tag">${t('sponsored')}</span></div>`:''}</div></button>`).join('')}</div></div><div class="rdots" id="rdots" style="--rcms:${R.RC_MS}ms">${rc.slice(0,10).map((_,i)=>`<button data-rgo="${i}" aria-label="${i+1}"><i class="${i===0?'on':''}"></i></button>`).join('')}<button class="rcpp" data-rpp aria-label="${t('pause')}" aria-pressed="false"><span></span><span></span></button></div>`;

export function homeWelcome(){const n=(st.user.name||'').split(' ')[0]||'there',here=GEO.status==='found'||GEO.status==='far',place=GEO.status==='far'&&GEO.place?GEO.place:CITYFULL,on=openNow(),first=on[0];
  return `<div class="wcm hwx-hero"><div class="hwx-l"><div class="hwx-top"><span class="hwx-loc${here?' on':''}">${ic('location-outline',14)}${esc(place)}</span>${here?'':`<button class="hwx-ll" data-locon>${t('loc_enable')}</button>`}<span class="m">${t('wc_hi')} ${esc(n)}</span></div><h1>${t('hm_q')}</h1>${searchBtn()}${catRail()}</div>
  <button class="hwx-now" ${first?`data-open="${first.id}"`:''}><span class="hwx-nl">${t('hm_open')}</span><b>${on.length}</b><span class="hwx-nm">${t('hm_closest')}</span>${first?`<span class="hwx-nc"><b>${first.n}</b><span>${meta(first)}</span></span>`:''}<span class="hwx-ng">${ic('arrow-forward-outline',20)}</span></button></div>`}

export function homeSide(){const rec=st.recent.filter(i=>sv(i)).slice(0,3),al=st.nt.slice(0,3),here=GEO.status==='found'||GEO.status==='far',fv=favList().slice(0,4);
  const row=x=>`<button class="li hsr" data-open="${x.id}"><span class="a gsa">${artS(x)}${mono(x)}</span><span style="flex:1;min-width:0;text-align:start"><b style="color:var(--t1)">${x.n}</b><br><span class="m">${meta(x)}</span></span>${x.o?'':`<span class="tag">${t('closed')}</span>`}</button>`;
  return `${here?'':`<div class="hsc hwx-tip"><span class="hwx-tipi">${ic('location-outline',20)}</span><b>${t('hw_tip_t')}</b><p class="m">${t('hw_tip_s')}</p><button class="btn2" data-locon>${t('loc_enable')}</button></div>`}
  <div class="hsc"><div class="row"><h3 style="margin:0">${t('favs')}</h3><button class="m" data-tab="fav" style="padding:4px 0">${t('see_all')}</button></div>${fv.length?fv.map(x=>row(x.s)).join(''):`<p class="m">${t('no_fav')}</p>`}</div>
  <div class="hsc"><h3>${t('recent_o')}</h3>${rec.length?rec.map(i=>row(sv(i))).join(''):`<p class="m">${t('no_hist')}</p>`}</div>
  <div class="hsc"><div class="row"><h3 style="margin:0">${t('notif_t')}</h3><button class="m" data-tab="notif" style="padding:4px 0">${t('see_all')}</button></div>${al.map((n,i)=>`<button class="li hsr" data-notif="${i}"><span style="flex:1;min-width:0;text-align:start;${n.r?'':'color:var(--t1)'}">${tt(n.m)}<br><span class="m">${t(n.w)}</span></span>${n.r?'':'<i class="ud" role="img" aria-label="'+t('unread')+'"></i>'}</button>`).join('')}</div>
  ${isPro()?`<div class="hsc"><h3>${t('g_partner')}</h3><div class="hwx-qa"><button data-tab="studio">${ic('stats-chart-outline',18)}<span>${t('g_studio')}</span></button><button data-newadd>${ic('create-outline',18)}<span>${t('pt_cta')}</span></button></div></div>`:''}`}

export function home(){const rc=recList(),on=openNow(),offers=offerCards();
  if(WEB)return `${homeWelcome()}<div class="hg"><div class="hgl">${secHead(t('hm_open'),t('hm_open_s'),seeAll('cats',on.length))}${list(on.slice(0,6).map(s=>({s})),t('no_active'),'search-outline')}${offers.length?`${secHead(t('svp_offers'),t('hm_offers_s'))}<div class="hm-mos">${offers.slice(0,6).map(ofc).join('')}</div>`:''}${recCarousel(rc)}<p class="m">${t('demo')}</p></div><div class="hgr">${homeSide()}</div></div>`;
  return `<div class="hm-hero">${searchBtn()}${catRail()}</div>${secHead(t('hm_open'),t('hm_open_s'),seeAll('cats',on.length))}<div class="hm-rows">${on.slice(0,4).map(nrow).join('')}</div>${homeOffers()}${secHead(t('favs'),t('most_sub'),seeAll('fav',st.favs.size))}${favAv()}${recCarousel(rc)}<p class="m">${t('demo')}</p>`}
