// features/cards.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {hasOffer, offerPct} from '../data/catalog.js';
import {WEB} from '../core/config.js';
import {CHEV, ic} from '../core/icons.js';
import {t} from '../core/i18n.js';
import {S, st} from '../core/market.js';
import {cat, cn} from '../core/state.js';
import {SC} from './ranking.js';
import {SPLIT} from './router.js';

export function artOld(id,v=0){return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><rect width="100" height="100" fill="${cat(id).c}"/>${SC[id][v%3]}</svg>`}

export const pvOf=s=>s.pv!==undefined?s.pv:s.id%3;

export const mono=s=>`<i class="mono">${s.n.replace(/[^A-Za-zÀ-ÿ ]/g,'').split(' ').filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase()}</i>${s.o?'':`<i class="cl-tag">${t('closed')}</i>`}${hasOffer(s)?`<i class="of-tag">-${offerPct(s)}%</i>`:''}`;

export const STR='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.2l-5.9 3.4 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>'.repeat(5);

export const stars=r=>`<span class="st"><span class="g">${STR}</span><span class="f" style="width:${r/5*100}%">${STR}</span></span>`;

export const rate=s=>s.rv?`${stars(s.r)} <b style="color:var(--t1)">${s.r}</b> (${s.rv} ${t('rev')})`:`<span class="tag">${t('new_tag')}</span>`;

export const meta=s=>`${cn(s.c)}${st.sw.loc?`, ${s.d} ${t('km')}`:''}`;

export function card(x,i=0){const s=x.s;return `<button class="card${WEB&&SPLIT()&&st.detail===s.id?' sel':''}" style="--i:${Math.min(i,10)}" data-open="${s.id}"><div class="a">${thumbOf(s)}${mono(s)}</div><div class="cb"><b>${s.n}</b><span class="m">${rate(s)}</span><span class="m">${meta(s)}</span>${s.sp||x.tq||s.ex?`<span>${s.sp?`<span class="tag">${t('sponsored')}</span> `:''}${x.tq?`<span class="tag">${t('topq')}</span> `:''}${s.ex?`<span class="tag">${t('illus')}</span>`:''}</span>`:''}</div></button>`}

export const list=(l,e,icon)=>l.length?`<div class="cgrid">${l.map((x,i)=>card(x,i)).join('')}</div>`:`<div class="empty">${icon?`<span class="ic">${ic(icon,24)}</span>`:''}${e}</div>`;

// Section header shared by Home and Favorites: title, optional subtitle, optional "See all" pill with its count.
export const secHead=(h,sub,link)=>`<div class="sec-h"><div class="sec-t"><h2>${h}</h2>${sub?`<p class="m">${sub}</p>`:''}</div>${link||''}</div>`;

export const seeAll=(tab,n)=>`<button class="sec-all" data-tab="${tab}">${t('see_all')}<b>${n}</b>${CHEV}</button>`;

export function art(id,v=0){const Y=window.YIMG||{},r=v<0?1:v%3,im=r===1?(Y.cat&&Y.cat[id]):r===2?((Y.gal&&Y.gal[id])||(Y.svc&&Y.svc[id])||(Y.cat&&Y.cat[id])):((Y.svc&&Y.svc[id])||(Y.cat&&Y.cat[id]));return im?`<img class="ph" alt="" loading="lazy" decoding="async" src="${im}">`:artOld(id,v<0?0:v)}

export function artS(s,v){return (s&&s.photos&&s.photos.length)?`<img class="ph" alt="" loading="lazy" decoding="async" src="${s.photos[0]}">`:art(s.c,v==null?pvOf(s):v)}

export function ysApply(){const Y=window.YSV||{},A=window.YSA||{};S.forEach(x=>{const nm=typeof x.n==='string'?x.n:(x.n&&x.n.en),k=Y[nm]?nm:A[nm];if((!x.own||x.id<100)&&k&&Y[k]&&!(x.photos&&x.photos[0]===Y[k]))x.photos=[Y[k]]})}

export const galOf=s=>s.photos&&s.photos.length?`<div class=\"gal\">${s.photos.map((p,i)=>`<div class=\"a\"><img class=\"ph\" alt=\"\" src=\"${p}\">${i===0?mono(s):''}</div>`).join('')}</div>`:`<div class=\"gal\">${[0,1,2].map(v=>`<div class=\"a\">${art(s.c,(pvOf(s)+v)%3)}${v===0?mono(s):''}</div>`).join('')}</div>`;

export const thumbOf=s=>s.photos&&s.photos[0]?`<img class=\"ph\" alt=\"\" loading=\"lazy\" src=\"${s.photos[0]}\">`:artS(s);

export const proImg=k=>{const u=((window.YIMG||{}).pro||{})[k];return u?`<img class="${k==='ver'?'yver':'ypro'}" alt="" loading="lazy" src="${u}">`:''};
