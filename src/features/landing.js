import {askFaq, askLabel, askPill, newSections} from './landing-new.js';
// features/landing.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {WEBEN} from '../core/config.js';
import {$, fmtN, hs} from '../core/dom.js';
import {t, tt} from '../core/i18n.js';
import {LN, SRCH, THEMEI, ic} from '../core/icons.js';
import {S, st} from '../core/market.js';
import {R} from '../core/runtime.js';
import {CITY, act, cat, sv} from '../core/state.js';
import {C, PQ, lg} from '../data/catalog.js';
import {OWNA, ctrOf, grp, kpi, lineChart, seriesM, sumM} from './analytics.js';
import {sess} from './auth.js';
import {art, artS, meta, mono, rate, stars, thumbOf} from './cards.js';
import {phStudio} from './partner.js';
import {recList} from './ranking.js';
import {HINTS, RM} from './rotator.js';
import {CI} from './search.js';
import {PLANS, money} from './sponsor.js';
import {worldInner} from './world.js';

R.landAgain=0;

R.lastLandScr='';

export const LP_WORDS=['rides','meals','pharmacies','hotels','home repairs','flights','salons','groceries'];

R.lpT={};

R.lpw=[5,3,2,2,1,1];

R.lpCat='food';

R.lpPh=0;

R.lpStepI=0;

R.lpStepPause=0;

R.lpWi=0;

R.lpR=30;

export function phoneMock(){const r=recList().filter(x=>!x.s.ex).slice(0,3),o=sv(9)||OWNA()[0]||S[0],vs=seriesM([o],'v',7),mx=Math.max(...vs);
 return `<div class="ph-tilt"><div class="ph-dev" aria-hidden="true">
 <div class="ph-s on"><div class="ph-top"><span class="row" style="gap:6px">${lg(18)}<b>yavel</b></span><span class="tag lc on" style="pointer-events:none">${ic('location',11)}${CITY}</span></div><div class="ph-sb">${SRCH}<span>${tt(HINTS)[0]}</span></div><div class="ph-h">${t('recommended')}</div>${r.map(x=>`<div class="ph-card"><div class="a">${artS(x.s)}${mono(x.s)}</div><div><b>${x.s.n}</b><div class="m">${rate(x.s)}</div><div class="m">${meta(x.s)}</div></div></div>`).join('')}</div>
 <div class="ph-s"><div class="ph-top"><b>${t('cats_t')}</b></div><div class="ph-bt">${C.slice(0,6).map((c,i)=>`<div class="bt"><div class="a">${art(c.id,i%3)}</div><span class="bi">${ic(CI[c.id]+'-outline',16)}</span><span class="bn"><b>${tt(c.n)}</b></span></div>`).join('')}</div></div>
 ${phStudio(o)}  <div class="ph-nav">${['home','heart','grid','notifications','settings'].map((n,i)=>ic(n+(i?'-outline':''),20)).join('')}</div></div></div>
 <div class="ph-dots">${[0,1,2].map(i=>`<button class="${i===0?'on':''}" data-phs="${i}" aria-label="Screen ${i+1}"></button>`).join('')}</div>
 <span class="fl f1">${t('f_open')}</span><span class="fl f2">${stars(4.8)} 4.8</span><span class="fl f3">${t('sponsored')}</span>`}

export function stepVis(i){const hs=act().filter(s=>s.c==='health').slice(0,3),x=recList().find(r=>!r.s.ex)||recList()[0],f=act().filter(s=>st.favs.has(s.id)).slice(0,3);
 const mini=s=>`<div class="ph-card"><div class="a">${thumbOf(s)}${mono(s)}</div><div><b>${s.n}</b><div class="m">${rate(s)}</div><div class="m">${meta(s)}</div></div></div>`;
 return [`<div class="sv-search"><div class="ph-sb">${SRCH}<span>${t('lp_st_search')}</span></div>${hs.map(mini).join('')}</div>`,
 `<div class="sv-cmp">${mini(x.s)}<div class="chips wrap" style="padding:10px 0 0"><span class="chip">${stars(x.s.r)} ${x.s.r}</span><span class="chip">${meta(x.s)}</span><span class="chip">${t('f_open')}</span><span class="chip">${t('topq')}</span></div></div>`,
 `<div class="sv-web"><div class="sv-bar"><i></i><i></i><i></i><span dir="ltr">https://${x.s.u}</span></div><div class="sv-pg"><b>${x.s.n}</b><p class="m">${t('lp_st_note')}</p><span class="lbtn" style="margin-top:6px">${t('lp_st_book')}</span></div><p class="m" style="margin-top:10px">${t('lp_st_open')}</p></div>`,
 `<div class="sv-fav"><div class="sv-toast">${ic('notifications',18)}<span>${t('lp_st_alert')}</span><b class="bd">2</b></div>${f.map(mini).join('')}</div>`][i]}

export function rkItems(){return S.filter(x=>x.c==='food'&&!x.ex&&x.a).slice(0,6)}

export function rkScore(x,w){const sc=[(hs(x.id,1,1)%100)/100*.4+.6,x.q/100,Math.max(0,1-x.d/8),x.p/100,x.f/100,(hs(x.id,2,2)%100)/100],sm=w.reduce((a,b)=>a+b,0)||1;return sc.reduce((a,v,i)=>a+v*w[i],0)/sm}

export function rkStars(){document.querySelectorAll('.rkrow').forEach((r,i)=>r.querySelectorAll('.rkst').forEach(b=>{const v=+b.dataset.v;b.classList.toggle('on',v<=R.lpw[i]);b.setAttribute('aria-pressed',v<=R.lpw[i]?'true':'false')}))}

export function rkRender(first){const box=$('rkres');if(!box)return;const old={};box.querySelectorAll('[data-rid]').forEach(e=>{old[e.dataset.rid]=e.getBoundingClientRect().top});
 const items=rkItems().map(x=>({x,s:rkScore(x,R.lpw)})).sort((a,b)=>b.s-a.s);
 box.innerHTML=items.map((o,i)=>`<div class="rkr" data-rid="${o.x.id}"><span class="rkn">${i+1}</span><div class="a">${artS(o.x)}${mono(o.x)}</div><div class="rkm"><b>${o.x.n}</b><span class="m">${meta(o.x)}</span></div><div class="rks2"><span class="m">${t('lp_match')}</span>${stars(o.s*5)}</div></div>`).join('');
 if(!first&&!RM())box.querySelectorAll('[data-rid]').forEach(e=>{const o=old[e.dataset.rid];if(o===undefined)return;const dy=o-e.getBoundingClientRect().top;if(dy){e.style.transition='none';e.style.transform='translateY('+dy+'px)';requestAnimationFrame(()=>{e.style.transition='transform .5s cubic-bezier(.22,1,.36,1)';e.style.transform=''})}})}

export function cxPanel(id){const c=cat(id),l=act().filter(s=>s.c===id).sort((a,b)=>(a.ex-b.ex)||b.q-a.q).slice(0,3);
 return `<div class="cxb bt w"><div class="a">${art(id,0)}</div><span class="bi">${ic(CI[id]+'-outline',22)}</span><span class="bn"><b>${tt(c.n)}</b><span>${act().filter(s=>s.c===id).length} ${t('services')}</span></span></div><div class="cxl">${l.map(s=>`<div class="card"><div class="a">${thumbOf(s)}${mono(s)}</div><div class="cb"><b>${s.n}</b><span class="m">${rate(s)}</span><span class="m">${meta(s)}</span></div></div>`).join('')}</div><button class="lbtn" data-lauth="reg">${t('lp_cx_open')} ${ic('arrow-forward-outline',18,'flip')}</button>`}

export function lpsPanel(R){const x=sv(9)||OWNA()[0]||S[0],L1=[x],cur={v:sumM(L1,'v',R),o:sumM(L1,'o',R),f:sumM(L1,'f',R),i:sumM(L1,'i',R)},prv={v:sumM(L1,'v',R,1),o:sumM(L1,'o',R,1),f:sumM(L1,'f',R,1),i:sumM(L1,'i',R,1)},vs=seriesM(L1,'v',R),os=seriesM(L1,'o',R);
const peers=act().filter(y=>y.c===x.c&&y.id!==x.id),avgR=peers.reduce((q,y)=>q+y.r,0)/(peers.length||1),avgC=peers.reduce((q,y)=>q+ctrOf(y),0)/(peers.length||1)*100,myC=cur.v?cur.o/cur.v*100:0;
return `<div class="kg" style="grid-template-columns:repeat(2,1fr);margin-top:0">${kpi(t('k_views'),cur.v,prv.v,vs)}${kpi(t('st3'),cur.o,prv.o,os)}${kpi(t('m_favs'),cur.f,prv.f,seriesM(L1,'f',R))}${kpi(t('sp_ctr'),myC,prv.v?prv.o/prv.v*100:0,os.map((o,i)=>o/(vs[i]||1)*100),1)}</div><p class="m" style="margin:-2px 0 6px">${t('vs_prev')}</p><h3>${t('ch_t')}</h3><div class="pc" style="margin:0 0 6px">${lineChart(R>30?grp(vs,7):vs,R>30?grp(os,7):os,R)}<div class="legend"><span><i style="background:var(--t1)"></i>${t('lg_v')}</span><span><i style="background:var(--ac)"></i>${t('lg_o')}</span></div></div><h3>${t('fn_t')}</h3><div class="pc">${[[t('fn_i'),cur.i],[t('fn_v'),cur.v],[t('fn_o'),cur.o],[t('fn_f'),cur.f]].map((q,i,z)=>`<div class="fn"><div class="row"><span>${q[0]}</span><span class="m">${fmtN(q[1])}${i?', '+(z[i-1][1]?(q[1]/z[i-1][1]*100).toFixed(1):0)+'%':''}</span></div><div class="bar2"><i style="width:${Math.max(2,q[1]/Math.max(1,cur.i)*100)}%"></i></div></div>`).join('')}</div><h3>${t('bn_t')}</h3><div class="pc">${[[t('rating'),x.rv?x.r.toFixed(1):'-',avgR.toFixed(1)],[t('sp_ctr'),myC.toFixed(1)+'%',avgC.toFixed(1)+'%']].map(q=>`<div class="li" style="border:0"><span>${q[0]}</span><span class="m"><b style="color:var(--t1)">${t('bn_you')} ${q[1]}</b>, ${t('bn_avg')} ${q[2]}</span></div>`).join('')}</div>`}

export function lpStop(){Object.values(R.lpT).forEach(clearInterval);R.lpT={}}

export function lpPhone(i){R.lpPh=i;document.querySelectorAll('.ph-s').forEach((s,k)=>s.classList.toggle('on',k===i));document.querySelectorAll('.ph-dots button').forEach((b,k)=>b.classList.toggle('on',k===i))}

export function lpStep(i){R.lpStepI=i;const bs=[...document.querySelectorAll('.stb')];bs.forEach(b=>b.classList.remove('on'));void(bs[0]&&bs[0].offsetWidth);bs.forEach((b,k)=>b.classList.toggle('on',k===i));document.querySelectorAll('.sv').forEach((v,k)=>v.classList.toggle('on',k===i))}

export function lpScroll(){const L=$('land');if(!L)return;const n=$('lnav'),sc=L.scrollTop,h=L.scrollHeight-L.clientHeight;if(n)n.classList.toggle('sc',sc>8);const pr=$('lprog');if(pr)pr.style.transform='scaleX('+(h>0?Math.min(1,sc/h):0)+')';const bt=$('lbtt');if(bt)bt.classList.toggle('show',sc>600);
 let cur='';['idea','how','world','cats','pt','faq'].forEach(id=>{const e=document.getElementById('sec-'+id);if(e&&e.offsetTop-140<=sc)cur=id});document.querySelectorAll('.llinks button').forEach(b=>b.classList.toggle('on',b.dataset.lgo===cur&&cur!==''))}

export function landing(){const rv='rv'+(R.landAgain?' rvd':''),se=sess(),total=act().length;
 const acts=se?`<button class="lbtn" data-lapp>${t('lp_open')}</button>`:`<button class="lghost" data-lauth="login">${t('signin')}</button><button class="lbtn" data-lauth="reg">${t('lp_create')}</button>`;
 const EB={idea:'lp_nav_idea',how:'lp_nav_how',cats:'lp_nav_cats',feat:'lp_nav_feat',pt:'lp_nav_pt',faq:'lp_nav_faq'};
  const sec=(id,cls,inner)=>`<section class="lsec ${cls||''}" id="sec-${id}"><div class="lw">${EB[id]?`<span class="lx-eb ${rv}">${t(EB[id])}</span>`:''}${inner}</div></section>`;
 const FQ=[['lp_q0','lp_a0'],['wq','wa'],['q1','a1'],['q2','a2'],['q3','a3'],['lp_q5','lp_a5'],['lp_q6','lp_a6'],['lp_q7','lp_a7'],['q4','a4']];
 return `<div class="lbg" aria-hidden="true"><i></i><i></i><i></i></div><header class="lnav" id="lnav"><div class="lprog"><i id="lprog"></i></div><div class="lw lnr"><button class="lbrand" data-lgo="top" aria-label="Yavel">${lg(34)}<b>yavel</b></button><nav class="llinks" aria-label="Sections">${[['idea','lp_nav_idea'],['how','lp_nav_how'],['ask',null],['world','lp_nav_rank'],['cats','lp_nav_cats'],['pt','lp_nav_pt'],['faq','lp_nav_faq']].map(x=>`<button data-lgo="${x[0]}">${x[1]?t(x[1]):askLabel()}</button>`).join('')}</nav><span class="lact">${WEBEN?'':`<span class="lsw" role="group" aria-label="${t('language')}">${[['en','EN'],['fr','FR'],['ar','ع']].map(o=>`<button class="${st.lang===o[0]?'on':''}" data-lang="${o[0]}" aria-label="${LN[o[0]]}">${o[1]}</button>`).join('')}</span>`}<button class="av" data-themetoggle aria-label="${t('theme')}" title="${t('theme')}">${THEMEI}</button>${acts}<button class="lburger" data-lmenu aria-label="Menu"><i></i><i></i></button></span></div><div class="lmob" id="lmob">${[['idea','lp_nav_idea'],['how','lp_nav_how'],['world','lp_nav_rank'],['cats','lp_nav_cats'],['pt','lp_nav_pt'],['faq','lp_nav_faq']].map(x=>`<button data-lgo="${x[0]}">${t(x[1])}</button>`).join('')}</div></header>
 <section class="lhero lw" id="sec-top"><div class="lh-copy"><span class="leye">${t('lp_eye')}</span><h1>${t('lp_h1')}</h1><p class="lrot">${t('lp_rot')} <span class="rwrap"><b class="rw" id="rw">${LP_WORDS[0]}</b></span> ${t('lp_rot_end')}</p><p class="lsub">${t('lp_sub')}</p>${askPill()}<div class="lcta">${se?`<button class="lbtn big" data-lapp>${t('lp_open')} ${ic('arrow-forward-outline',18,'flip')}</button>`:`<button class="lbtn big" data-lauth="reg">${t('lp_cta1')} ${ic('arrow-forward-outline',18,'flip')}</button>`}<button class="lghost big" data-lgo="how">${t('lp_cta2')}</button></div><button class="llink" data-ldemo>${t('lp_demo')}</button><div class="lx-try"><span>${t('lp_try')}</span>${PQ.slice(0,3).map(q=>`<button data-lq="${q[1]}">${tt(q[2])}</button>`).join('')}</div><ul class="lchips"><li>${ic('shield-checkmark-outline',16)}${t('lp_c1')}</li><li>${ic('pricetag-outline',16)}${t('lp_c2')}</li>${WEBEN?'':`<li>${ic('language-outline',16)}${t('lp_c3')}</li>`}</ul></div><div class="lh-vis" id="lhv">${(window.YIMG||{}).hero?`<img class="lh-photo" alt="" src="${YIMG.hero}">`:''}${phoneMock()}</div></section>
 <section class="lstats"><div class="lw lsg">${[[total,t('lp_s1')],[C.length,t('cats_n')],...(WEBEN?[]:[[3,t('lp_s3')]]),[0,t('lp_s4')]].map(x=>`<div class="${rv}"><b class="cu" data-to="${x[0]}">${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div></section>
 ${sec('idea','',`<h2 class="lh2 ${rv}">${t('lp_p_t')}</h2><div class="l3">${[['lp_p1t','lp_p1','grid-outline'],['lp_p2t','lp_p2','swap-horizontal-outline'],['lp_p3t','lp_p3','pricetag-outline']].map(c=>`<div class="lcard ${rv}"><span class="lic">${ic(c[2],24)}</span><h3>${t(c[0])}</h3><p>${t(c[1])}</p></div>`).join('')}</div>
 <div class="lsplit lsol"><div class="${rv}">${(window.YIMG||{}).explore?`<img class="lbiz" alt="" loading="lazy" src="${YIMG.explore}">`:''}<h2 class="lh2">${t('lp_sol_t')}</h2><p class="llead">${t('lp_sol')}</p></div><div class="ldg ${rv}"><div class="ldb"><b>${t('lp_d_u')}</b><span>${t('lp_d_us')}</span></div><span class="lda">${ic('arrow-forward-outline',24)}</span><div class="ldb ldy"><b>${t('lp_d_y')}</b><span>${t('lp_d_ys')}</span></div><span class="lda">${ic('arrow-forward-outline',24)}</span><div class="ldb"><b>${t('lp_d_p')}</b><span>${t('lp_d_ps')}</span></div></div></div>`)}
 ${sec('how','lalt',`<h2 class="lh2 ${rv}">${t('lp_h_t')}</h2><p class="llead ${rv}">${t('lp_how_s')}</p><div class="stp ${rv}" id="stp"><div class="stl">${[['lp_k1t','lp_k1'],['lp_k2t','lp_k2'],['lp_k3t','lp_k3'],['lp_k4t','lp_k4']].map((s,i)=>`<button class="stb ${i===0?'on':''}" data-lstep="${i}"><span class="lnum2">0${i+1}</span><span class="stt"><b>${t(s[0])}</b><span>${t(s[1])}</span></span><i class="stbar"></i></button>`).join('')}</div><div class="stv">${[0,1,2,3].map(i=>`<div class="sv ${i===0?'on':''}">${((window.YIMG||{}).step||[])[i]?`<img class="stph" alt="" loading="lazy" style="object-position:${['50% 30%','50% 50%','62% 50%','50% 28%'][i]}" src="${YIMG.step[i]}">`:''}${stepVis(i)}</div>`).join('')}</div></div>`)}
 ${newSections(rv,!!se)}
 ${sec('world','lworld',worldInner(rv))}  ${sec('cats','lalt',`<h2 class="lh2 ${rv}">${t('lp_cx_t')}</h2><div class="cxt ${rv}" role="tablist">${C.map(c=>`<button role="tab" class="${c.id===R.lpCat?'on':''}" data-lcat="${c.id}">${ic(CI[c.id]+'-outline',18)}${tt(c.n)}</button>`).join('')}</div><div class="cxp ${rv}" id="cxp">${cxPanel(R.lpCat)}</div>`)}
 ${sec('feat','',`<h2 class="lh2 ${rv}">${t('lp_f_t')}</h2><div class="lx-grid">${[['lp_f1t','lp_f1','person-outline'],['lp_f2t','lp_f2','location-outline'],['lp_f7t','lp_f7','open-outline'],['lp_f8t','lp_f8','time-outline'],['lp_f3t','lp_f3','heart-outline'],['lp_f4t','lp_f4','notifications-outline'],['lp_f6t','lp_f6','pricetag-outline'],['ft6t','ft6','stats-chart-outline']].map(c=>`<div class="lcard ${rv}"><span class="lic">${ic(c[2],24)}</span><h3>${t(c[0])}</h3><p>${t(c[1])}</p></div>`).join('')}</div>`)}
 ${sec('pt','lalt',`<div class="lsplit lsplit-top"><div class="${rv}">${(window.YIMG||{}).biz?`<img class="lbiz" alt="" loading="lazy" src="${YIMG.biz}">`:''}<h2 class="lh2">${t('lp_ps_t')}</h2><p class="llead">${t('lp_ps_s')}</p><div class="seg lps-seg">${[7,30,90].map(r=>`<button class="${r===R.lpR?'on':''}" data-lps="${r}">${t('r'+r)}</button>`).join('')}</div><div id="lps">${lpsPanel(R.lpR)}</div></div><div class="${rv}"><h2 class="lh2">${t('lp_pl_t')}</h2><p class="llead">${t('lp_pl_s')}</p><div class="plg">${PLANS.map(p=>`<div class="plc ${p[0]==='plus'?'pop':''}">${p[0]==='plus'?`<span class="pop-t">${t('lp_pop')}</span>`:''}<b>${t('sp_'+p[0])}</b><div class="plp">${money(p[2])}</div><span class="m">${p[1]} ${t('sp_d')}</span><p>${t('sp_b_'+p[0])}</p></div>`).join('')}</div><div class="lpl">${[['lp_pt1','stats-chart-outline'],['lp_pt2','create-outline'],['lp_pt4','grid-outline'],['lp_pt5','time-outline'],['lp_pt3','pricetag-outline']].map(p=>`<div class="lpr"><span class="lic">${ic(p[1],22)}</span><span>${t(p[0])}</span></div>`).join('')}</div><button class="lbtn" data-lauth="reg">${t('lp_pt_cta')} ${ic('arrow-forward-outline',18,'flip')}</button></div></div>`)}
 ${sec('faq','',`<h2 class="lh2 ${rv}">${t('lp_q_t')}</h2><div class="lfaq ${rv}">${askFaq()}${FQ.map(q=>`<details><summary>${t(q[0])}${ic('chevron-down-outline',18)}</summary><p>${t(q[1])}</p></details>`).join('')}</div><p class="lx-help ${rv}">${t('lp_help')} <a href="mailto:support@yavel.example" dir="ltr">support@yavel.example</a></p>`)}
 <section class="lend${(window.YIMG||{}).cta?' ph':''}"${(window.YIMG||{}).cta?` style="background-image:linear-gradient(rgba(10,10,10,.74),rgba(10,10,10,.74)),url(${YIMG.cta});background-size:cover;background-position:center"`:''}><div class="lw ${rv}"><h2 class="lh2">${t('lp_end_t')}</h2><p class="llead">${t('lp_end_s')}</p>${se?`<button class="lbtn big inv" data-lapp>${t('lp_open')}</button>`:`<button class="lbtn big inv" data-lauth="reg">${t('lp_cta1')} ${ic('arrow-forward-outline',18,'flip')}</button>`}</div></section>
 <footer class="lfoot"><div class="lw lx-fg"><div class="lx-fb"><span class="lbrand">${lg(28)}<b>yavel</b></span><span class="m">${t('lp_foot')}</span></div><div class="lx-fc"><h4>${t('lp_fc_prod')}</h4>${[['how','lp_nav_how'],['world','lp_nav_rank'],['cats','lp_nav_cats'],['feat','lp_nav_feat']].map(x=>`<button data-lgo="${x[0]}">${t(x[1])}</button>`).join('')}</div><div class="lx-fc"><h4>${t('lp_nav_pt')}</h4><button data-lgo="pt">${t('lp_ps_t')}</button><button data-lauth="reg">${t('lp_pt_cta')}</button></div><div class="lx-fc"><h4>${t('lp_fc_help')}</h4><button data-lgo="faq">${t('lp_nav_faq')}</button><a href="mailto:support@yavel.example" dir="ltr">support@yavel.example</a></div></div><div class="lw lx-fn"><span class="m lnote">${t('lp_note')}</span></div></footer>
 <button class="lbtt" id="lbtt" data-lgo="top" aria-label="${t('lp_top')}" title="${t('lp_top')}">${ic('chevron-down-outline',20)}</button>`}

export function lpInit(){lpStop();const L=$('land'),els=[...L.querySelectorAll('.rv:not(.rvd)')],cu=[...L.querySelectorAll('.cu')];
 const fin=el=>{el.classList.add('rvd')},cnt=el=>{const to=+el.dataset.to;if(RM()||!to||el.dataset.d){el.textContent=to;return}el.dataset.d=1;let t0=null;const step=ts=>{if(t0===null)t0=ts;const p=Math.min(1,(ts-t0)/900),e=1-Math.pow(1-p,3);el.textContent=Math.round(to*e);if(p<1)requestAnimationFrame(step)};el.textContent=0;requestAnimationFrame(step)};
 if(!('IntersectionObserver' in window)){els.forEach(fin);cu.forEach(e=>{e.textContent=e.dataset.to})}else{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){fin(e.target);const c=e.target.querySelector&&e.target.querySelector('.cu');if(c)cnt(c);io.unobserve(e.target)}}),{root:L,threshold:.12});els.forEach(e=>io.observe(e))}
 if(st.scr!=='landing')return;rkRender(1);lpPhone(R.lpPh);lpStep(R.lpStepI);lpScroll();
 if(!RM()){R.lpT.w=setInterval(()=>{const e=$('rw');if(!e)return;R.lpWi=(R.lpWi+1)%LP_WORDS.length;e.textContent=LP_WORDS[R.lpWi];e.classList.remove('swa');void e.offsetWidth;e.classList.add('swa')},2300);
  R.lpT.p=setInterval(()=>{if(!R.lpPhPause)lpPhone((R.lpPh+1)%3)},4200);R.lpT.s=setInterval(()=>{if(!R.lpStepPause)lpStep((R.lpStepI+1)%4)},4800)}
 const hv=$('lhv'),pt=hv&&hv.querySelector('.ph-tilt');if(hv&&pt){hv.onmousemove=e=>{const r=hv.getBoundingClientRect(),x=(e.clientX-r.left)/(r.width||1)-.5,y=(e.clientY-r.top)/(r.height||1)-.5;pt.style.transform='perspective(900px) rotateY('+(x*10).toFixed(2)+'deg) rotateX('+(-y*8).toFixed(2)+'deg)';R.lpPhPause=1};hv.onmouseleave=()=>{pt.style.transform='';R.lpPhPause=0}}
 const sp=$('stp');if(sp){sp.onmouseenter=()=>{R.lpStepPause=1};sp.onmouseleave=()=>{R.lpStepPause=0}}}

R.lpPhPause=0;
