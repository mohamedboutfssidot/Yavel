// features/sponsor.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {render} from '../app/shell.js';
import {D3} from '../core/d3.js';
import {XT, t} from '../core/i18n.js';
import {MK, st} from '../core/market.js';
import {sv} from '../core/state.js';
import {card} from './cards.js';

export function approveSim(id){const x=sv(id);if(!x||!x.pend)return;x.pend=0;x.a=1;
 st.nt.unshift({s:id,m:D3(x.n+' was approved and is now live on Yavel.',x.n+' a été approuvé et est maintenant en ligne sur Yavel.','تمت الموافقة على '+x.n+' وهي الآن متاحة على Yavel.'),w:'now',r:0});
 if(x.spst==='pending'){x.spst='active';x.sp=1;x.spd=planDays(x.spp);st.nt.unshift({s:id,m:D3('Sponsorship for '+x.n+' is live for '+x.spd+' days.','La sponsorisation de '+x.n+' est active pour '+x.spd+' jours.','بدأ الترويج لـ '+x.n+' لمدة '+x.spd+' يومًا.'),w:'now',r:0})}
 const ae=document.activeElement;if(st.scr==='app'&&!(ae&&/INPUT|TEXTAREA/.test(ae.tagName||'')))render()}

export const PLANS=MK.plans;

export const money=MK.money;

export const planDays=id=>(PLANS.find(p=>p[0]===id)||[0,0,0])[1];

export const planPrice=id=>(PLANS.find(p=>p[0]===id)||[0,0,0])[2];

export const reach=d=>d*160;

export function planPick(sel,attr){return [['none',0,0],...PLANS].map(p=>{const id=p[0],on=sel===id;return `<button class="plan ${on?'on':''}" ${attr}="${id}" aria-pressed="${on}"><span class="row"><b style="color:var(--t1)">${id==='none'?t('sp_none'):t('sp_'+id)}</b><span class="m">${id==='none'?'':p[1]+' '+t('sp_d')}</span></span><span class="m">${id==='none'?t('sp_none_s'):t('sp_b_'+id)}</span><span class="row" style="margin-top:2px"><b style="color:var(--t1)">${id==='none'?t('free'):money(p[2])}</b>${id==='none'?'':`<span class="m">~${reach(p[1]).toLocaleString('en-US')} ${t('views_w')} (${XT('demo_est')})</span>`}</span></button>`}).join('')}

export const spLabel=x=>x.spst==='active'?x.spd+' '+t('sp_left'):x.spst==='paused'?t('s_paused'):t('sp_pend');

export function sponsorP(){const x=sv(st.spId),m=st.sm,stt=x.spst||'none',left=x.spd||0,tot=planDays(x.spp)||1,pn=stt==='pending';
 const head=`<button class="m" data-tab="partner" style="padding:4px 0">${t('back')}</button><h1>${t('sp_t')}</h1><div style="pointer-events:none;margin-top:10px">${card({s:x})}</div>`;let body='';
 if(stt!=='none'){const imp=(tot-left)*160+(x.id*13%90),op=Math.round(imp*.04),v=k=>pn?'-':k;
  body=`<div class="stats">${[[v(left),t('sp_left')],[v(imp.toLocaleString('en-US')),t('sp_impr')],[v(op),t('opens')],[v('4.0%'),t('sp_ctr')]].map(q=>`<div><b>${q[0]}</b><span class="m">${q[1]}</span></div>`).join('')}</div>
  <div class="li"><span>${t('sp_t')}</span><span class="m">${t('sp_'+x.spp)}, ${tot} ${t('sp_d')}</span></div><div class="li"><span>${t('f_status')}</span><span class="tg ${stt==='active'?'on':''}">${stt==='active'?t('act'):stt==='paused'?t('s_paused'):t('sp_pend')}</span></div>
  ${stt==='active'?`<button class="btn2" data-sppause>${t('sp_pause')}</button>`:stt==='paused'?`<button class="btn" data-spresume style="margin-top:14px">${t('resume')}</button>`:`<p class="m" style="margin-top:10px">${t('sp_starts')}</p>`}
  ${!pn?`<button class="btn2" data-spextend>${t('sp_extend')} +${tot} ${t('sp_d')} (${money(planPrice(x.spp))})</button>`:''}<button class="btn2" data-spcancel>${t('sp_cancel')}</button>`}
 else body=`<p class="m" style="margin-top:12px">${t('sp_sub')}</p><h3>${t('sp_choose')}</h3>${planPick(m.plan,'data-mplan')}${m.plan!=='none'?`<div class="li"><span>${t('sp_total')}</span><b style="color:var(--t1)">${money(planPrice(m.plan))}</b></div><p class="m">${t('sp_pay_note')}</p><button class="btn" data-spstart style="margin-top:12px">${t('sp_start')}</button>`:''}<p class="m" style="margin-top:12px;line-height:1.5">${t('sp_rules')}</p>`;
 return `<div class="sp-wrap">`+head+body+`<p class="m" style="margin-top:14px">${t('demo')}</p></div>`}
