// features/home.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {WEB} from '../core/config.js';
import {esc} from '../core/dom.js';
import {GEO} from '../core/geo.js';
import {t, tt} from '../core/i18n.js';
import {CHEV, SRCH, ic} from '../core/icons.js';
import {st} from '../core/market.js';
import {R} from '../core/runtime.js';
import {CITYFULL, act, isPro, sv} from '../core/state.js';
import {C, FX, hasOffer} from '../data/catalog.js';
import {artS, list, meta, mono, rate, secHead, seeAll} from './cards.js';
import {favList, recList} from './ranking.js';
import {twCur} from './rotator.js';
import {CI} from './search.js';

export function homeWelcome(){const n=(st.user.name||'').split(' ')[0]||'there',here=GEO.status==='found'||GEO.status==='far',place=GEO.status==='far'&&GEO.place?GEO.place:CITYFULL,unread=st.nt.filter(q=>!q.r).length;
  return `<div class="wcm hwx-welcome"><div class="hwx-top"><span class="hwx-loc${here?' on':''}">${ic('location-outline',14)}${esc(place)}</span>${here?'':`<button class="hwx-ll" data-locon>${t('loc_enable')}</button>`}</div><h1>${t('wc_hi')} ${esc(n)}</h1><p class="m">${act().length} ${t('wc_sub')} ${C.length} ${t('wc_near')}</p><div class="hwx-stats"><button data-tab="fav"><b>${st.favs.size}</b><span>${t('fav_t')}</span></button><button data-tab="notif"><b>${unread}</b><span>${t('notif_t')}</span></button><button data-tab="cats"><b>${C.length}</b><span>${t('cats_t')}</span></button></div><div class="chips wrap hwx-cats">${C.map(c=>`<button class="chip" data-gocat="${c.id}" style="display:inline-flex;align-items:center;gap:6px">${ic(CI[c.id]+'-outline',16)}${tt(c.n)}</button>`).join('')}</div></div>`}

// Best offers: open services with discounted items, best rated first (the rank is the stars users give).
export function homeOffers(){const l=act().filter(s=>hasOffer(s)&&s.o&&FX[s.c]).sort((a,b)=>b.r-a.r).slice(0,8);if(!l.length)return '';return `${secHead(t('svp_offers'),t('hm_offers_s'))}<div class="hs hof">${l.map((s,i)=>`<button class="hc" style="--i:${i}" data-open="${s.id}"><div class="a">${artS(s)}${mono(s)}</div><div class="cb"><b>${s.n}</b><span class="m">${rate(s)}</span><span class="m">${meta(s)}</span></div></button>`).join('')}</div>`}

// Website only: the closest services (real distances once the position is known).
export function homeNear(){const near=act().slice().sort((a,b)=>a.d-b.d).slice(0,4).map(s=>({s}));return `${secHead(t('hw_near'),t('hw_near_s'),seeAll('cats',act().length))}${list(near,t('no_active'),'search-outline')}`}

export function homeSide(){const rec=st.recent.filter(i=>sv(i)).slice(0,4),al=st.nt.slice(0,3),here=GEO.status==='found'||GEO.status==='far';
  const qb=(ic0,a,attr)=>`<button ${attr}>${ic(ic0,18)}<span>${a}</span></button>`;
  return `${here?'':`<div class="hsc hwx-tip"><span class="hwx-tipi">${ic('location-outline',20)}</span><b>${t('hw_tip_t')}</b><p class="m">${t('hw_tip_s')}</p><button class="btn2" data-locon>${t('loc_enable')}</button></div>`}
  <div class="hsc"><h3>${t('hs_qa')}</h3><div class="hwx-qa">${qb('search-outline',t('search_ph'),'data-search')}${qb('grid-outline',t('cats_t'),'data-tab="cats"')}${qb('heart-outline',t('fav_t'),'data-tab="fav"')}${qb('notifications-outline',t('notif_t'),'data-tab="notif"')}${isPro()?`${qb('stats-chart-outline',t('g_studio'),'data-tab="studio"')}${qb('create-outline',t('pt_cta'),'data-newadd')}`:''}</div></div>
  <div class="hsc"><h3>${t('recent_o')}</h3>${rec.length?rec.map(i=>{const x=sv(i);return `<button class="li hsr" data-open="${x.id}"><span class="a gsa">${artS(x)}${mono(x)}</span><span style="flex:1;min-width:0;text-align:start"><b style="color:var(--t1)">${x.n}</b><br><span class="m">${meta(x)}</span></span></button>`}).join(''):`<p class="m">${t('no_hist')}</p>`}</div>
  <div class="hsc"><div class="row"><h3 style="margin:0">${t('notif_t')}</h3><button class="m" data-tab="notif" style="padding:4px 0">${t('see_all')}</button></div>${al.map((n,i)=>`<button class="li hsr" data-notif="${i}"><span style="flex:1;min-width:0;text-align:start;${n.r?'':'color:var(--t1)'}">${tt(n.m)}<br><span class="m">${t(n.w)}</span></span>${n.r?'':'<i class="ud" role="img" aria-label="'+t('unread')+'"></i>'}</button>`).join('')}</div>`}

export function home(){const rc=recList(),fv=favList().slice(0,4);
 return `${WEB?homeWelcome():''}<button class="sb" data-search aria-label="${t('search_ph')}">${SRCH}<span class="ph"><span class="tw">${twCur()}</span></span><span class="sbk">${ic('options-outline',20)}</span></button>
 <div class="hg"><div class="hgl">${secHead(t('recommended'),t('rec_sub'),seeAll('rec',rc.length))}<div class="rcw"><button class="rcb rcp" data-rstep="-1" aria-label="${t('prev')}">${ic('arrow-forward-outline',20)}</button><button class="rcb rcn" data-rstep="1" aria-label="${t('next')}">${ic('arrow-forward-outline',20)}</button><div class="hs rcar" id="rcar" tabindex="0" role="region" aria-roledescription="carousel" aria-label="${t('recommended')}">${rc.slice(0,10).map((x,i)=>`<button class="hc" style="--i:${i}" data-open="${x.s.id}"><div class="a">${artS(x.s)}${mono(x.s)}</div><div class="cb"><b>${x.s.n}</b><div class="m">${rate(x.s)}</div><div class="m">${meta(x.s)}</div>${x.s.sp?`<div style="margin-top:4px"><span class="tag">${t('sponsored')}</span></div>`:''}</div></button>`).join('')}</div></div><div class="rdots" id="rdots" style="--rcms:${R.RC_MS}ms">${rc.slice(0,10).map((_,i)=>`<button data-rgo="${i}" aria-label="${i+1}"><i class="${i===0?'on':''}"></i></button>`).join('')}<button class="rcpp" data-rpp aria-label="${t('pause')}" aria-pressed="false"><span></span><span></span></button></div>
 ${homeOffers()}${WEB?homeNear():''}${secHead(t('favs'),t('most_sub'),seeAll('fav',st.favs.size))}${list(fv,t('no_fav'),'heart-outline')}<p class="m">${t('demo')}</p></div>${WEB?`<div class="hgr">${homeSide()}</div>`:''}</div>`}
