// features/rotator.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {D3} from '../core/d3.js';
import {$} from '../core/dom.js';
import {t, tt} from '../core/i18n.js';
import {st} from '../core/market.js';
import {R} from '../core/runtime.js';
import {SPLIT} from './router.js';

export const HINTS=D3(['Taxi nearby','Pharmacy open now','Pizza delivery','Hotel tonight','Hair salon','Movie tickets'],['Taxi à proximité','Pharmacie de garde','Livraison de pizza','Hôtel ce soir','Salon de coiffure','Billets de cinéma'],['تاكسي قريب','صيدلية مفتوحة الآن','توصيل بيتزا','فندق الليلة','صالون حلاقة','تذاكر سينما']);

R.RC_MS=3000;

R.RC_RESUME=1200;

R.rc={i:0,t:null,pause:0,rs:null,sy:null};

export const rcTarget=(el,c)=>document.documentElement.dir==='rtl'?-(el.scrollWidth-(c.offsetLeft+c.offsetWidth)):c.offsetLeft;

export function rcDots(){const ds=[...document.querySelectorAll('#rdots i')];ds.forEach(d=>d.classList.remove('on'));void(ds[0]&&ds[0].offsetWidth);if(ds[R.rc.i])ds[R.rc.i].classList.add('on')}

export function rcSchedule(ms){clearTimeout(R.rc.t);R.rc.t=setTimeout(rcTick,ms||R.RC_MS)}

export function rcTick(){const ov=document.getElementById('ov'),sh=document.getElementById('sheet');
 if(RM()||R.rc.pause||R.rc.hold||document.hidden||st.scr!=='app'||st.tab!=='home'||(st.detail&&!SPLIT())||(sh&&sh.classList.contains('on'))||(ov&&ov.classList.contains('on'))){if(!RM())rcSchedule(500);return}
 rcGo(R.rc.i+1)}

export function rcInit(){rcClones();R.rc.i=0;R.rc.pause=0;clearTimeout(R.rc.rs);const d=document.getElementById('rdots');if(d)d.classList.remove('p');rcDots();const hb=document.querySelector('.rcpp');if(hb){hb.classList.toggle('held',!!R.rc.hold);hb.setAttribute('aria-pressed',String(!!R.rc.hold));hb.setAttribute('aria-label',R.rc.hold?t('resume'):t('pause'))}if(!RM()&&!R.rc.hold)rcSchedule();else clearTimeout(R.rc.t)}

export function rcUser(){R.rc.pause=1;clearTimeout(R.rc.t);clearTimeout(R.rc.rs);const d=document.getElementById('rdots');if(d)d.classList.add('p')}

export function rcEnd(){clearTimeout(R.rc.rs);R.rc.rs=setTimeout(rcResume,R.RC_RESUME)}

export function rcResume(){R.rc.pause=0;const d=document.getElementById('rdots');if(d)d.classList.remove('p');rcDots();if(!RM())rcSchedule()}

export function rcSync(){clearTimeout(R.rc.sy);R.rc.sy=setTimeout(()=>{if(R.rc.wrap)return;const el=document.getElementById('rcar');if(!el)return;let b=0,bd=1e9;el.querySelectorAll('.hc:not(.cl)').forEach((c,k)=>{const dd=Math.abs(rcTarget(el,c)-el.scrollLeft);if(dd<bd){bd=dd;b=k}});if(b!==R.rc.i){R.rc.i=b;rcDots()}},120)}

export const RM=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);

R.tw={i:0,n:0,mode:'type',wait:0};

export const twList=()=>[t('search_ph'),...tt(HINTS).map(h=>t('search_try')+' "'+h+'"')];

export const twCur=()=>{const L=twList();return Array.from(L[R.tw.i%L.length]).slice(0,R.tw.n).join('')};

export function twTick(){const L=twList(),ch=Array.from(L[R.tw.i%L.length]);if(RM()){R.tw.n=ch.length;if(++R.tw.wait>60){R.tw.wait=0;R.tw.i++;R.tw.n=Array.from(L[R.tw.i%L.length]).length}}
 else if(R.tw.wait>0)R.tw.wait--;
 else if(R.tw.mode==='type'){R.tw.n++;if(R.tw.n>=ch.length){R.tw.n=ch.length;R.tw.mode='hold';R.tw.wait=34}}
 else if(R.tw.mode==='hold')R.tw.mode='erase';
 else{R.tw.n-=2;if(R.tw.n<=0){R.tw.n=0;R.tw.mode='type';R.tw.i++;R.tw.wait=5}}
 const e=document.querySelector('.sb .tw');if(e)e.textContent=twCur()}

(function(){let dr=null,sup=0;const car=t=>t&&t.closest?t.closest('#rcar'):null;
document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;const el=car(e.target);if(!el)return;dr={el,x:e.clientX,sl:el.scrollLeft,m:0,id:e.pointerId};rcUser()},true);
document.addEventListener('pointermove',e=>{if(!dr||e.pointerId!==dr.id)return;const dx=e.clientX-dr.x;if(!dr.m&&Math.abs(dx)>6){dr.m=1;dr.el.classList.add('drag');dr.el.style.scrollSnapType='none';dr.el.style.scrollBehavior='auto'}if(dr.m)dr.el.scrollLeft=dr.sl-dx},true);
const up=()=>{if(!dr)return;const d=dr;dr=null;if(d.m){d.el.classList.remove('drag');d.el.style.scrollSnapType='';d.el.style.scrollBehavior='';sup=1;setTimeout(()=>{sup=0},80);let b=0,bd=1e9;d.el.querySelectorAll('.hc:not(.cl)').forEach((c,k)=>{const dd=Math.abs(rcTarget(d.el,c)-d.el.scrollLeft);if(dd<bd){bd=dd;b=k}});rcGo(b,true)}rcEnd()};
document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);
document.addEventListener('click',e=>{if(sup&&car(e.target)){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('keydown',e=>{const a=document.activeElement;if(!a||a.id!=='rcar')return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const rtl=document.documentElement.dir==='rtl';rcUser();rcGo(R.rc.i+(((e.key==='ArrowRight')!==rtl)?1:-1),true);rcEnd()}});


document.addEventListener('touchstart',e=>{if(car(e.target))rcUser()},{capture:true,passive:true});document.addEventListener('touchend',e=>{if(car(e.target))rcEnd()},{capture:true,passive:true});
document.addEventListener('focusin',e=>{if(car(e.target))rcUser()});document.addEventListener('focusout',e=>{if(car(e.target))rcEnd()});
})();

export function rcClones(){const el=$('rcar');if(!el)return;el.querySelectorAll('.cl').forEach(c=>c.remove());[...el.querySelectorAll('.hc')].slice(0,3).forEach(c=>{const k=c.cloneNode(true);k.classList.add('cl');k.setAttribute('aria-hidden','true');k.tabIndex=-1;el.appendChild(k)})}

export function rcGo(i,smooth){const el=$('rcar');if(!el)return;const cs=[...el.querySelectorAll('.hc:not(.cl)')],all=[...el.querySelectorAll('.hc')],n=cs.length;if(!n)return;let tg;if(i>=n&&all.length>n){tg=all[n+Math.min(i-n,all.length-n-1)];R.rc.i=i%n}else{R.rc.i=((i%n)+n)%n;tg=cs[R.rc.i]}
const lf=rcTarget(el,tg);if(el.scrollTo)el.scrollTo({left:lf,behavior:smooth===false?'auto':'smooth'});else el.scrollLeft=lf;
if(tg.classList.contains('cl')){clearTimeout(R.rc.jp);R.rc.wrap=1;const ti=i%n;let tr=0;const chk=()=>{if(Math.abs(el.scrollLeft-lf)<3||tr++>14){el.style.scrollSnapType='none';el.style.scrollBehavior='auto';el.scrollLeft=rcTarget(el,cs[ti]);R.rc.i=ti;requestAnimationFrame(()=>{el.style.scrollSnapType='';el.style.scrollBehavior='';R.rc.wrap=0;rcDots()})}else R.rc.jp=setTimeout(chk,80)};R.rc.jp=setTimeout(chk,500)}else R.rc.wrap=0
rcDots();if(!R.rc.pause&&!R.rc.hold)rcSchedule()}
