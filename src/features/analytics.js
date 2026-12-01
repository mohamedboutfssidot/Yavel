// features/analytics.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {clamp, esc, fmtN, hs} from '../core/dom.js';
import {t, tt} from '../core/i18n.js';
import {ic} from '../core/icons.js';
import {MK, S, st} from '../core/market.js';
import {R} from '../core/runtime.js';
import {cn} from '../core/state.js';
import {vw} from './favorites.js';

export const LANGMIX=MK.langMix;

export const H12=MK.h12;

export const dayW=[.88,.94,1,1.04,1.14,1.26,1.12];

export const ctrOf=x=>clamp(.10+(x.q-70)/300,.06,.28);

export const hh=h=>H12?((h%12)||12)+(h<12?' am':' pm'):String(h).padStart(2,'0')+':00';

export const OWNA=()=>S.filter(x=>x.own&&!x.pend&&!x.rej);

export const psSel=()=>{const o=OWNA();return st.ps.svc?o.filter(x=>x.id===st.ps.svc):o};

export function mDay(x,m,tt0){const base=(150+(x.id*37%400)+(st.uc[x.id]||0)*3)/7*R.CFG.scale,gk=({steady:.35,growth:.6,spike:.35}[R.CFG.curve]||.35)*(1+(x.id%3)*.15),f=(1-gk*(1-Math.exp(tt0/60)))*(R.CFG.curve==='spike'?(tt0===-2?2.2:tt0===-1?1.5:1):1),wd=dayW[((tt0%7)+7)%7],nz=n=>.9+(hs(x.id,tt0+700,n)%200)/1000;
 const v=Math.max(1,Math.round(base*f*wd*nz(1)));if(m==='v')return v;if(m==='i')return Math.round(v*(3.1+(x.id%5)/10)*nz(2));
 const o=Math.max(0,Math.round(v*ctrOf(x)*nz(3)));return m==='o'?o:Math.round(o*.14*nz(4))}

export function sumM(list,m,R,prev){let s=0;for(const x of list)for(let k=0;k<R;k++)s+=mDay(x,m,-(k+(prev?R:0)));return s}

export function seriesM(list,m,R){const a=[];for(let k=R-1;k>=0;k--){let s=0;for(const x of list)s+=mDay(x,m,-k);a.push(s)}return a}

export const grp=(a,n)=>{const o=[];for(let i=0;i<a.length;i+=n)o.push(a.slice(i,i+n).reduce((p,c)=>p+c,0));return o};

export const pDelta=(c,p)=>p?Math.round((c-p)/p*100):0;

export const psSummary=()=>{const o=OWNA();return o.length?fmtN(sumM(o,'v',7))+' '+t('views_w'):''};

export function spark(a){const n=Math.min(a.length,14),s=a.length>n?grp(a,Math.ceil(a.length/n)):a,mx=Math.max(...s,1),mn=Math.min(...s),w=76,h=22;return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" dir="ltr" aria-hidden="true" style="margin-top:2px"><path d="${s.map((v,i)=>(i?'L':'M')+(s.length===1?0:i/(s.length-1)*w).toFixed(1)+' '+(h-2-(h-4)*((v-mn)/((mx-mn)||1))).toFixed(1)).join('')}" fill="none" stroke="var(--t3)" stroke-width="1.5"/></svg>`}

export const kpi=(label,cur,prev,arr,pct)=>{const d=pDelta(cur,prev);return `<div class="kp"><span class="m">${label}</span><b>${pct?cur.toFixed(1)+'%':fmtN(cur)}</b><span class="dl ${d<0?'neg':''}">${ic(d<0?'trending-down-outline':'trending-up-outline',14)}${d>0?'+':''}${d}%</span>${spark(arr)}</div>`};

export function lineChart(vs,os,R){const W=300,H=130,pl=6,pb=18,n=vs.length,mx=Math.max(...vs,1),mo=Math.max(...os,1),X=i=>pl+(W-2*pl)*(n===1?0:i/(n-1)),Yv=v=>H-pb-(H-pb-10)*(v/mx),Yo=v=>H-pb-(H-pb-10)*(v/mo),P=(a,Y)=>a.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('');
 return `<svg class="lc" viewBox="0 0 ${W} ${H}" width="100%" dir="ltr" role="img" aria-label="${t('ch_t')}"><path d="${P(vs,Yv)}L${X(n-1)} ${H-pb}L${X(0)} ${H-pb}Z" fill="var(--t1)" opacity=".07"/><path class="ln" d="${P(vs,Yv)}" fill="none" stroke="var(--t1)" stroke-width="2"/><path class="ln" d="${P(os,Yo)}" fill="none" stroke="var(--ac)" stroke-width="2"/><text x="${pl}" y="${H-4}" style="fill:var(--t3);font-size:10px">${R} ${t('sp_d')}</text><text x="${W-pl}" y="${H-4}" text-anchor="end" style="fill:var(--t3);font-size:10px">${t('today')}</text></svg>`}

export const PK={transport:[8,18],food:[13,20],hotel:[11,21],travel:[11,21],fuel:[8,17],health:[10,16],shopping:[13,18],beauty:[12,17],fun:[20,15],home:[9,18]};

export const hrW=(c,h)=>(PK[c]||[12,19]).reduce((a,p)=>a+Math.exp(-((h-p)**2)/(2*2.2*2.2)),0)+(h<6?.02:.08);

export function peakSvg(c){const w=Array.from({length:24},(_,h)=>hrW(c,h)),mx=Math.max(...w),pk=w.indexOf(mx);return {pk,svg:`<svg viewBox="0 0 300 100" width="100%" dir="ltr" role="img" aria-label="${t('pk_t')}">${w.map((v,h)=>{const bh=Math.max(3,Math.round(v/mx*70));return `<rect x="${3+h*12.2}" y="${78-bh}" width="8.5" height="${bh}" fill="${h===pk?'var(--ac)':'var(--t1)'}" opacity="${h===pk?1:.75}"/>`}).join('')}${[0,6,12,18].map(h=>`<text x="${3+h*12.2}" y="94" style="fill:var(--t3);font-size:9.5px">${hh(h)}</text>`).join('')}</svg>`}}

export const hbar=(label,pct,extra)=>`<div class="fn"><div class="row"><span>${label}</span><span class="m">${extra||''}${extra?' ':''}${pct}%</span></div><div class="bar2"><i style="width:${Math.max(2,pct)}%"></i></div></div>`;

export const focusSvc=list=>list.length===1?list[0]:list.slice().sort((a,b)=>vw(b)-vw(a))[0];

export function dist5(x){const w=[1,2,3,4,5].map(s=>Math.exp(-((s-x.r)**2)/(2*.75*.75))),sm=w.reduce((a,b)=>a+b,0);return w.map(v=>v/sm)}

export function psScore(x){const dl=Array.from(tt(x.t)||'').length,ck=[['c_desc',dl>=80,25],['hours',!!(x.hrs||x.o),15],['c_link',!!x.u,20],['c_photos',!x.man||x.pv!==undefined,30],['c_rev',x.rv>=10,10]];return {ck,score:ck.reduce((a,c)=>a+(c[1]?c[2]:0),0)}}

export function psReport(list,R){const L=[t('g_studio')+' - '+t('ps_sub'),R+' '+t('sp_d'),''];list.forEach(x=>{const v=sumM([x],'v',R),vp=sumM([x],'v',R,1),o=sumM([x],'o',R),op=sumM([x],'o',R,1),f=sumM([x],'f',R);L.push(esc(x.n).replace(/&amp;/g,'&').replace(/&quot;/g,'"')+' ('+cn(x.c)+')',' '+t('k_views')+': '+fmtN(v)+' ('+(pDelta(v,vp)>0?'+':'')+pDelta(v,vp)+'%)',' '+t('st3')+': '+fmtN(o)+' ('+(pDelta(o,op)>0?'+':'')+pDelta(o,op)+'%)',' '+t('m_favs')+': '+fmtN(f),' '+t('sp_ctr')+': '+(o/v*100).toFixed(1)+'%',' '+t('rating')+': '+(x.rv?x.r.toFixed(1)+' ('+x.rv+')':'-'),' '+t('ls_t')+': '+psScore(x).score+'/100','')});return L.join('\n')}
