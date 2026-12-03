// app/shell.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {saveUserSoon} from '../core/persist.js';
import {WEB} from '../core/config.js';
import {$, esc} from '../core/dom.js';
import {XT, t} from '../core/i18n.js';
import {THEMEI, ic} from '../core/icons.js';
import {st} from '../core/market.js';
import {GEO, UNIT, geoSync, lookupPlace, requestLocation} from '../core/geo.js';
import {R} from '../core/runtime.js';
import {CITY, CITYFULL, isPro, sv, unread} from '../core/state.js';
import {lg} from '../data/catalog.js';
import {studioP} from '../features/admin.js';
import {authPage} from '../features/auth.js';
import {addForm, prev} from '../features/builder.js';
import {artS, ysApply} from '../features/cards.js';
import {fav, fres, rec} from '../features/favorites.js';
import {gsHTML} from '../features/global-search.js';
import {home} from '../features/home.js';
import {landing, lpInit, lpStop} from '../features/landing.js';
import {notif} from '../features/notifications.js';
import {langScreen, login, onb, splash} from '../features/onboarding.js';
import {dsRender, partner, partnerStudio} from '../features/partner.js';
import {rcInit} from '../features/rotator.js';
import {SPLIT, webMeta} from '../features/router.js';
import {cats, res, search} from '../features/search.js';
import {detail} from '../features/service.js';
import {admin, settings} from '../features/settings.js';
import {sponsorP} from '../features/sponsor.js';

R.lastKey='';

export const NI={home:'home',fav:'heart',cats:'grid',notif:'notifications',settings:'settings',partner:'swap-horizontal',studio:'stats-chart',add:'add-circle'};

export const T=[['home','tab_home'],['fav','tab_fav'],['cats','tab_cats'],['notif','tab_notif'],['settings','settings_t']];

export const TBASE=T.slice();

export const TPRO=[['home','tab_home'],['studio','tab_studio'],['add','tab_add'],['notif','tab_notif'],['settings','settings_t']];

export const depth=()=>{if(st.scr!=='app')return ({splash:0,lang:1,onb:2,login:3,loc:4,push:5}[st.scr]||0)*10+(st.scr==='onb'?st.ob:0);return 100+((st.detail&&!SPLIT())?2:(st.admin||st.sp||st.cc||['search','rec','partner','add','sponsor','studio','demo'].includes(st.tab))?1:0)+(st.tab==='demo'&&st.studio.pg?1:0)+(st.tab==='studio'&&st.ps.pg?1:0)};

R.lastDp=0;

R.entering=0;

export function navBuild(){$('nav').innerHTML='<i class="nind"></i><div class="navbrand">'+lg(30)+'<b>yavel</b></div>'+T.map(x=>`<button data-tab="${x[0]}"><span class="ni"><span class="io">${ic(NI[x[0]]+'-outline',26)}</span><span class="if">${ic(NI[x[0]],26)}</span>${x[0]==='notif'?'<span class="bd" hidden></span>':''}</span><span class="nl"></span></button>`).join('')}

export function navUpdate(){const nav=$('nav');const wk=isPro()?'p':'b';document.body.classList.toggle('isPro',isPro());const mv=$('v');if(mv&&st.scr==='app'&&['partner','studio','sponsor','demo'].includes(st.tab)&&!mv.querySelector('.dmo'))mv.insertAdjacentHTML('afterbegin',`<div class="dmo tag" style="margin-bottom:6px">${XT('demo_n')}</div>`);if(nav.dataset.k!==wk){nav.dataset.k=wk;T.splice(0,T.length,...(isPro()?TPRO:TBASE));navBuild()}if(!nav.querySelector('.nind'))navBuild();let on=-1;nav.querySelectorAll('button').forEach((b,i)=>{const a=T[i][0]===st.tab;if(a)on=i;b.classList.toggle('on',a);b.setAttribute('aria-label',t(T[i][1]));b.setAttribute('title',t(T[i][1]));b.querySelector('.nl').textContent=t(T[i][1]);if(a)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 nav.style.setProperty('--i',Math.max(on,0));nav.classList.toggle('noind',on<0);
 const bd=nav.querySelector('.bd'),u=unread();if(bd&&String(bd.dataset.n)!==String(u)){bd.textContent=u;bd.dataset.n=u;bd.hidden=!u;if(u){bd.classList.remove('b');void bd.offsetWidth;bd.classList.add('b')}}}

export function headerHTML(){const here=st.sw.loc&&(GEO.status==='found'||GEO.status==='far'),lc=here?`<button class="tag lc on" data-tab="settings" aria-label="${t('r4')}">${ic('location',13)}${esc(GEO.status==='far'?(GEO.place||t('loc_found')):CITY)}</button>`:`<button class="tag lc" data-locon>${ic('location-outline',13)}${t('loc_enable')}</button>`;
 return `<span class="row" style="gap:10px">${lg(38)}<b style="font-family:var(--fh);color:var(--t1);font-size:27px;letter-spacing:-.4px">yavel</b></span>${gsHTML()}<span class="row" style="gap:8px">${lc}<button class="av" data-themetoggle aria-label="${t('theme')}" title="${t('theme')}">${THEMEI}</button></span>`}

export const locMsg=f=>{const n=GEO.km==null?'':Math.round(GEO.km*UNIT);const far=t('loc_far_s').replace(/\{d\}/g,n+' '+t('km')).replace(/\{city\}/g,CITY);
 return f==='finding'?[t('loc_finding'),t('loc_finding_s')]:f==='found'?[t('loc_found'),CITYFULL]:f==='far'?[t('loc_far'),(GEO.place?`<b>${esc(GEO.place)}</b><br>`:'')+far]:f==='denied'?[t('loc_denied'),t('loc_denied_s')]:f==='unavailable'?[t('loc_unavail'),t('loc_unavail_s')]:[t('loc_t'),t('loc_s')]};

export const radarHTML=(f,btns)=>{const m=locMsg(f),ok=f==='found'||f==='far',bad=f==='denied'||f==='unavailable';return `<div class="ctr" style="align-items:center;text-align:center"><div class="radar ${ok||bad?'done':''}"><i></i><i></i><i></i><span class="pin">${ic(f==='found'||f==='far'?'location':'location-outline',34)}</span></div><h1>${m[0]}</h1><p class="m" style="max-width:300px">${m[1]}</p>${btns||''}</div>`};

export const locScreen=()=>{const f=st.locState,bad=f==='denied'||f==='unavailable';return radarHTML(f,f==='ask'?`<button class="btn" data-locallow>${t('loc_allow')}</button><button class="m" data-locskip style="padding:12px">${t('not_now')}</button>`:bad?`<button class="btn" data-locallow>${t('loc_retry')}</button><button class="m" data-locskip style="padding:12px">${t('not_now')}</button>`:'')};

export const pushScreen=()=>`<div class="ctr" style="align-items:center;text-align:center"><span class="bellw">${ic('notifications',46)}</span><h1>${t('push_t')}</h1><p class="m" style="max-width:300px">${t('push_s')}</p><button class="btn" data-pushallow>${t('push_allow')}</button><button class="m" data-pushskip style="padding:12px">${t('not_now')}</button></div>`;

export function showLocOverlay(){const o=$('ov');o.className='on';o.innerHTML=radarHTML('finding');
 requestLocation().then(f=>{if(f==='found'||f==='far'){lookupPlace().then(()=>{if(o.className==='on'){o.innerHTML=radarHTML(f)}render()});o.innerHTML=radarHTML(f);setTimeout(()=>{st.sw.loc=1;o.className='';o.innerHTML='';render()},f==='found'?1200:2800)}
  else{st.sw.loc=0;o.innerHTML=radarHTML(f,`<button class="btn" data-locon>${t('loc_retry')}</button><button class="m" data-locclose style="padding:12px">${t('not_now')}</button>`);render()}})}

export function fx(){if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;$('v').querySelectorAll('.stats b').forEach(el=>{const raw=el.textContent.trim();if(!/^[\d\s,]+$/.test(raw))return;const to=+raw.replace(/[\s,]/g,''),sp=raw.includes(' '),fmt=n=>sp?String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' '):String(n);let t0=null;const step=ts=>{if(t0===null)t0=ts;const p=Math.min(1,(ts-t0)/700),e=1-Math.pow(1-p,3);el.textContent=fmt(Math.round(to*e));if(p<1)requestAnimationFrame(step)};el.textContent=fmt(0);requestAnimationFrame(step)})}

export function render(){ysApply();geoSync();saveUserSoon();if(WEB&&(st.scr==='landing'||st.scr==='auth')){const L=$('land'),same=R.lastLandScr===st.scr,sc=L.scrollTop;document.body.classList.add('lp');R.landAgain=same?1:0;R.lastLandScr=st.scr;L.innerHTML=st.scr==='landing'?landing():authPage();L.scrollTop=same?sc:0;L.setAttribute('lang',st.lang);clearTimeout(R.rc.t);lpInit();return}
 document.body.classList.remove('lp');R.lastLandScr='';lpStop();if(st.tab==='partner')st.tab='studio';const m=$('v'),app=st.scr==='app',inner=!st.admin&&st.tab!=='settings'&&st.tab!=='search'&&st.tab!=='rec'&&st.tab!=='partner'&&st.tab!=='add'&&st.tab!=='sponsor'&&st.tab!=='studio'&&st.tab!=='demo';
 const dp=depth(),key=[st.scr,st.tab,'',st.admin,st.ob,st.cc,st.add.done,st.sp,st.locState,st.tab==='demo'?st.studio.pg+':'+st.studio.edit:st.tab==='studio'?st.ps.sec+':'+st.ps.pg:''].join('|');
 if(key!==R.lastKey){m.className='enter '+(dp>R.lastDp?'fwd':dp<R.lastDp?'back':'tab');R.entering=1}else{m.className='';R.entering=0}
 R.lastKey=key;R.lastDp=dp;
 m.innerHTML=st.scr==='splash'?splash():st.scr==='lang'?langScreen():st.scr==='onb'?onb():st.scr==='login'?login():st.scr==='loc'?locScreen():st.scr==='push'?pushScreen():st.admin?admin():{home,search,cats,fav,notif,settings,rec,partner,add:addForm,sponsor:sponsorP,studio:partnerStudio,demo:studioP}[st.tab]();
 $('top').className=app&&inner?'':'off';$('top').innerHTML=headerHTML();$('top').classList.toggle('sc',m.scrollTop>4);
 $('nav').className=app?'':'off';$('app').classList.toggle('shell',WEB&&app);const split=SPLIT();$('app').classList.toggle('split',split);$('dp').innerHTML=split?`<div class="dph"><span class="m">${t('dp_t')}</span><button class="av" data-dclose aria-label="${t('dp_close')}" title="${t('dp_close')}">${ic('close-circle',20)}</button></div>`+detail():'';navUpdate();dsRender(split);
 if(app&&!st.admin&&st.tab==='search')res();if(app&&!st.admin&&st.tab==='fav')fres();if(app&&!st.admin&&st.tab==='add'&&!st.add.done)prev();webMeta();
 if(app&&st.tab==='home'&&!st.admin)rcInit();else clearTimeout(R.rc.t);
 if(R.entering)fx()}

export function launch(id){const s=sv(id);if(s&&s.own&&s.u&&/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(s.u)){st.opens++;st.uc[id]=(st.uc[id]||0)+1;window.open('https://'+s.u,'_blank','noopener,noreferrer');return}st.opens++;st.uc[id]=(st.uc[id]||0)+1;st.lo[id]=0;st.recent=[id,...st.recent.filter(x=>x!==id)].slice(0,6);const h=$('sheet');h.innerHTML=`<div class="sh"><div class="row"><b style="font-family:var(--fh);color:var(--t1)">${s.n}</b><button data-close class="tag">${t('close')}</button></div><div class="url">https://${s.u}</div><div class="pg"><div class="hero" style="height:110px;margin-top:0">${artS(s,0)}</div><p>${t('sheet_t')}</p></div><p class="m" style="margin-top:12px">${t('pv_cap')}</p></div>`;h.classList.add('on');const dsx=$('dsheet');if(dsx)dsx.inert=true;requestAnimationFrame(()=>{const c=h.querySelector('[data-close]');if(c)c.focus({preventScroll:true})})}
