// features/notifications.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {sendBooking} from '../core/api.js';
import {saveUserSoon} from '../core/persist.js';
import {esc} from '../core/dom.js';
import {XL, XT, t, tt} from '../core/i18n.js';
import {CHEV, ic, ic2} from '../core/icons.js';
import {YCC, st} from '../core/market.js';
import {R} from '../core/runtime.js';
import {sv, unread} from '../core/state.js';
import {ensureP} from '../data/catalog.js';
import {artS} from './cards.js';
import {agReq, pendingProps} from './agent.js';
import {FLT, flBase, flConf, flDay, flTimeLabel} from './flow.js';
import {money} from './sponsor.js';
import {ctr} from '../i18n/content.js';

export function nst(){st.tks=st.tks||[];st.alog=st.alog||[];st.nfl=st.nfl||'all';if(st.tko===undefined)st.tko='';return st}

export const tAgo=ts=>{const m=Math.max(0,Math.round((Date.now()-ts)/6e4));return m<1?XT('ago_now'):m<60?XT('ago_m').replace('{n}',m):m<1440?XT('ago_h').replace('{n}',Math.round(m/60)):XT('ago_d').replace('{n}',Math.round(m/1440))};

export const ntObj=(k,n)=>{const o=XL['nm_'+k];return {en:o.en.replace('{n}',n),fr:o.fr.replace('{n}',n),ar:o.ar.replace('{n}',n)}};

export function ntPush(sid,ref,key,name){nst();const old=ref?st.nt.find(x=>x.ty==='act'&&x.ref===ref):null,m=ntObj(key,name);if(old){old.m=m;old.ts=Date.now();old.r=0;st.nt.splice(st.nt.indexOf(old),1);st.nt.unshift(old)}else st.nt.unshift({ty:'act',s:sid,ref,m,r:0,ts:Date.now(),w:'ago5m'})}

export const TKS={ok:'tks_ok',req:'tks_req',placed:'tks_placed',acc:'tks_acc',way:'tks_way',rdy:'tks_rdy',done:'tks_done',paid:'tks_paid',cx:'tks_cx'};

export function actLog(){const z=sv(R.FL.id),d=R.FL.d,k=R.FL.k;if(!z)return;nst();ensureP(z);const L=z.items||[],F=(FLT[z.c]||FLT.shopping).b,fs=(z.x&&z.x.fs)||{},us=YCC.cur==='us',its=Object.keys(d.q||{}).filter(i=>d.q[i]>0&&L[i]).map(i=>({n:L[i][0],q:d.q[i],p:L[i][1]})),sub=its.reduce((a,x)=>a+x.p*x.q,0);let tot=0,due=0,status='ok',when='',nk='book_ok';
if(k==='book'){tot=flBase(z);status=flConf(z)==='manual'?'req':'ok';nk=status==='req'?'book_req':'book_ok';when=flDay(d.date)+(z.c==='hotel'?' \u00b7 '+d.nights+' '+XT('fl_nights'):F.includes('time')?' \u00b7 '+flTimeLabel(z,d):'')}
else if(k==='order'){const fee=d.mode==='deliv'?(fs.fee!==undefined&&fs.fee!==''?+fs.fee:(us?3:30)):0;tot=sub+fee;status='placed';nk='order';when=d.mode==='pick'?XT('fl_pick'):XT('fl_deliv')}
else{const full=flBase(z),dp=+fs.dep||20,dep=Math.max(1,Math.round(full*dp/100));tot=d.amt==='dep'?dep:full;due=d.amt==='dep'?full-dep:0;status='paid';nk='pay';when=d.amt==='dep'?XT('fl_dep').replace('20',dp):XT('fl_full')}
const tk={ref:d.ref,k,sid:z.id,n:z.n,items:its,tot,due,when,g:(k==='book'&&F.includes('g'))?d.g:0,mode:d.mode,addr:k==='order'&&d.mode==='deliv'?d.ad:'',status,ts:Date.now()};st.tks.unshift(tk);st.alog.unshift({ref:d.ref,k,sid:z.id,ts:tk.ts,sum:when});ntPush(z.id,d.ref,nk,z.n);sendBooking({ref:d.ref,kind:k,market:YCC.cur,service:{id:z.id,name:String(z.n)},items:its,total:tot,due,when,guests:tk.g,mode:d.mode,address:tk.addr,contact:{name:String(d.n||''),phone:String(d.ph||'')},notes:String(d.nt||'')});saveUserSoon()}

export function actLogInfo(){const z=sv(R.FL.id);if(!z)return;nst();const k=R.FL.k==='dir'?'dir':R.FL.kk==='wa'?'wa':'call';st.alog.unshift({ref:R.FL.d.ref,k,sid:z.id,ts:Date.now(),sum:''});ntPush(z.id,R.FL.d.ref,k,z.n)}

export function tkStatus(ref,ts){nst();const tk=st.tks.find(x=>x.ref===ref);if(!tk||tk.status==='cx')return;const pk=tk.mode==='pick',s2=[null,'acc',pk?'rdy':'way','done'][ts];if(!s2)return;tk.status=s2;ntPush(tk.sid,ref,{acc:'order_acc',way:'order_way',rdy:'order_rdy',done:'order_done'}[s2],tk.n)}

export function tkCancel(ref){nst();const tk=st.tks.find(x=>x.ref===ref);if(!tk||['cx','done','paid'].includes(tk.status))return;tk.status='cx';ntPush(tk.sid,ref,'cx',tk.n)}

export function tkCard(tk){const o=st.tko===tk.ref,act=!['cx','done','paid'].includes(tk.status);return `<div class="card tk" style="display:block;padding:14px;margin-top:10px"><button class="tk-h" data-tkopen="${tk.ref}" aria-expanded="${o}" style="display:flex;width:100%;align-items:center;gap:12px;text-align:start;background:transparent;color:var(--t1)"><span style="flex:1;min-width:0"><b>${tk.n}</b><br><span class="m">${XT('tk_'+tk.k)}${tk.when?' \u00b7 '+tk.when:''}</span></span><span class="tag">${XT(TKS[tk.status])}</span></button>${o?`<div style="margin-top:10px"><div class="li"><span>${XT('fl_ref')}</span><b dir="ltr">${tk.ref}</b></div>${tk.items.map(x=>`<div class="li"><span>${ctr(x.n)}${x.q>1?' \u00d7'+x.q:''}</span><span class="m" dir="ltr">${money(x.p*x.q)}</span></div>`).join('')}${tk.g?`<div class="li"><span>${XT('fl_guests')}</span><span class="m">${tk.g}</span></div>`:''}${tk.addr?`<div class="li"><span>${XT('fl_addr')}</span><span class="m">${esc(tk.addr)}</span></div>`:''}${tk.tot?`<div class="li"><span>${XT('fl_total')}</span><b dir="ltr">${money(tk.tot)}</b></div>`:''}${tk.due?`<div class="li"><span>${XT('tk_due')}</span><span class="m" dir="ltr">${money(tk.due)}</span></div>`:''}<div class="row" style="justify-content:flex-start;gap:14px;flex-wrap:wrap;margin-top:10px"><button class="m" data-open="${tk.sid}" style="text-decoration:underline">${XT('tk_open')}</button>${act?`<button class="m" data-tkcancel="${tk.ref}" style="text-decoration:underline">${XT('tk_cancel')}</button>`:''}</div></div>`:''}</div>`}

const nfThumb=(z,kind)=>`<span class="nfa"><span class="a">${z?artS(z,0):''}</span><span class="tb">${kind==='act'?ic2('bolt',11):ic('notifications',11)}</span></span>`;

export function actRow(l,i=0){const z=sv(l.sid),has=st.tks.some(x=>x.ref===l.ref);return `<button class="nfr" style="--i:${Math.min(i,8)}" ${has?`data-tkgo="${l.ref}"`:`data-open="${l.sid}"`}>${nfThumb(z,'act')}<div class="cb"><span class="nf-ti">${XT('tk_'+l.k)} \u00b7 ${z?z.n:''}</span><span class="m">${l.sum?l.sum+' \u00b7 ':''}${tAgo(l.ts)}</span></div>${CHEV}</button>`}

export function ntRow(n,i,k=0){const v=sv(n.s);if(!v)return '';return `<button class="nfr${n.r?'':' un'}" style="--i:${Math.min(k,8)}" data-notif="${i}">${nfThumb(v,n.ty)}<div class="cb"><span class="nf-ti">${tt(n.m)}</span><span class="m">${n.ts?tAgo(n.ts):t(n.w)}</span></div>${n.r?'':`<i class="ud" role="img" aria-label="${t('unread')}"></i>`}${CHEV}</button>`}

export function notif(){nst();const u=unread(),f=st.nfl,all=st.nt.map((n,i)=>[n,i]),svc=all.filter(x=>x[0].ty!=='act'),cnt={all:all.length,act:st.alog.length,tk:st.tks.length,svc:svc.length},
 chips=['all','act','tk','svc'].map(k=>`<button class="nfc${f===k?' on':''}${cnt[k]?'':' zero'}" data-nf="${k}" aria-pressed="${f===k}"><span>${XT('nf_'+k)}</span><b>${cnt[k]}</b></button>`).join(''),
 grp=L=>{let k=0;const sec=(lab,A)=>A.length?`<div class="nf-grp"><span>${XT(lab)}</span><b>${A.length}</b></div>${A.map(x=>ntRow(x[0],x[1],k++)).join('')}`:'';return sec('nf_new',L.filter(x=>!x[0].r))+sec('nf_earlier',L.filter(x=>x[0].r))},
 none=k=>`<div class="empty nf-empty"><span class="ic">${ic('notifications-outline',26)}</span><p>${XT(k)}</p></div>`;let b='';
if(f==='act')b=st.alog.length?st.alog.map((l,i)=>actRow(l,i)).join(''):none('nf_none_act');else if(f==='tk')b=st.tks.length?`<div class="nf-tks">${st.tks.map(tkCard).join('')}</div>`:none('nf_none_tk');else{const L=f==='svc'?svc:all;b=L.length?grp(L):none('nf_none_svc')}
return `${pendingProps().length?`<div class="ag-box">${pendingProps().map(agReq).join('')}</div>`:''}<div class="nf-head"><div><h1>${t('notif_t')}</h1><p class="m nf-sub">${u?`<i class="ud"></i>${u} ${t('unread')}`:`${ic2('check-circle',15)}${t('uptodate')}`}</p></div>${u?`<button class="nf-mark" data-readall>${ic2('check-circle',14)}${t('mark_all')}</button>`:''}</div><div class="nfbar" role="group" aria-label="${XT('nf_filter')}">${chips}</div><div class="nf-list">${b}</div>`}
