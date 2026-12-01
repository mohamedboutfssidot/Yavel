// features/service.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {D3} from '../core/d3.js';
import {$, dial, unx} from '../core/dom.js';
import {XT, t, tt} from '../core/i18n.js';
import {AI, CATI, TGI, ic2} from '../core/icons.js';
import {MK, st} from '../core/market.js';
import {R} from '../core/runtime.js';
import {sv} from '../core/state.js';
import {ACD, BKL, CL, FX, HL, SEC, SELM, UN, ensureP} from '../data/catalog.js';
import {artOld, artS, galOf, meta, mono, rate, stars} from './cards.js';
import {flConf} from './flow.js';
import {rank} from './ranking.js';
import {money} from './sponsor.js';
import {ctr, hrsL, langNm} from '../i18n/content.js';

export function xBlock(s){const x=s.x;if(!x)return'';const r=[['f_mail',x.mail]].filter(v=>v[1]),l=[['lig','Instagram'],['lfb','Facebook'],['lgm','Google Maps']].filter(v=>x.ln[v[0]]),cp=x.tg.map(v=>ic2(TGI[v]||'tag',14)+ctr(v));return `${r.length||l.length?`<h3 class="h-ic">${ic2('mail')}${XT('s_con')}</h3>`:''}${r.map(v=>`<div class="li"><span>${XT(v[0])}</span><span class="m" dir="ltr">${v[1]}</span></div>`).join('')}${l.map(v=>`<div class="li"><span>${v[1]}</span><span class="m" dir="ltr">${x.ln[v[0]].replace(/^https?:\/\/(www\.)?/,'')}</span></div>`).join('')}${cp.length?`<div class="chips" style="flex-wrap:wrap;padding-top:10px">${cp.map(v=>`<span class="tag">${v}</span>`).join('')}</div>`:''}`}

export const selMode=s=>{const m=s.x&&s.x.sm;return (m==='qty'||m==='multi'||m==='one')?m:(SELM[s.c]||'qty')};

export const selModeOf=a=>['qty','multi','one'].includes(a.sm)?a.sm:(SELM[a.cat]||'qty');

export function secUsed(s){const L=s.items||[],U=[...new Set(L.map(x=>x[7]||0))].sort((a,b)=>a-b);return U}

export function secTabs(s){const U=secUsed(s);if(U.length<2)return '';const sc=SEC[s.c]||[],cur=(st.secsel&&st.secsel[s.id]!==undefined)?st.secsel[s.id]:-1,L=s.items||[],cnt=i=>L.filter(x=>(x[7]||0)===i).length;return `<div class="hs sec-tabs" role="tablist" aria-label="${XT('pr_sec')}"><button class="chip ${cur<0?'on':''}" role="tab" aria-selected="${cur<0}" data-sect="${s.id}:-1">${XT('sec_all')} <span class="m">${L.length}</span></button>${U.map(i=>`<button class="chip ${cur===i?'on':''}" role="tab" aria-selected="${cur===i}" data-sect="${s.id}:${i}">${tt(sc[i]||D3('General','Général','عام'))} <span class="m">${cnt(i)}</span></button>`).join('')}</div>`}

export const capOf=(id,i)=>{const z=sv(+id),it=z&&z.items&&z.items[i];return it&&it[5]>0?it[5]:20};

export const selTx=s=>{const L=s.items||[],a=acList(s);return !!(L.length&&(a.includes('book')||a.includes('order')||a.includes('pay')))};

export function selInfo(s){const L=s.items||[],c=R.CART[s.id]||{};let n=0,sub=0;Object.keys(c).forEach(i=>{if(L[i]&&c[i]>0){n+=c[i];sub+=c[i]*L[i][1]}});return {n,sub}}

export function selBar(s){const q=selInfo(s),n=q.n,md=selMode(s),L=s.items||[],c=R.CART[s.id]||{},ch=Object.keys(c).find(i=>L[i]&&c[i]>0),nm=md==='one'&&ch!==undefined?ctr(L[ch][0]):'';return `<div class="yp-sel${n?' on':''}" id="ypsel"><div class="yp-sel-t">${ic2(n?'check-circle':'bag')}${n?(nm?`<b>${nm}</b>`:`<b dir="ltr">${n}</b><span>${XT(n===1?'sel_1':'sel_n')}</span>`)+`<span class="yp-sel-p" dir="ltr">${money(q.sub)}</span>`:`<span>${XT(md==='one'?'sel_0o':'sel_0')}</span>`}</div>${n?`<button class="m" data-cartclr="${s.id}" style="text-decoration:underline">${XT('sel_clr')}</button>`:''}</div><p class="m yp-hint" id="yphint" role="status"></p>`}

export function selNeed(){const e=$('ypsel'),h=$('yphint');if(h)h.textContent=XT('sel_need');if(e){e.classList.add('need');if(e.scrollIntoView)e.scrollIntoView({block:'center',behavior:'smooth'});setTimeout(()=>{e.classList.remove('need');if(h)h.textContent=''},2600)}}

export function bottomBlock(s){const L=acList(s);return (s.x&&s.x.fs&&s.x.fs.off?`<div class="empty" style="margin-top:14px">${XT('fl_paused')}</div>`:'')+(selTx(s)?selBar(s):'')+(L.length?`<h3 class="h-ic">${ic2('bolt')}${XT('ac_t')}</h3>`+actionBar(s):'')}

export function fxBlock(s){const f=FX[s.c];if(!f)return bottomBlock(s);ensureP(s);const ok=s.own?!!s.ver:s.q>=85,L=s.items||[],tx=selTx(s),md=selMode(s),cart=R.CART[s.id]||{},cur=(st.secsel&&st.secsel[s.id]!==undefined&&secUsed(s).includes(st.secsel[s.id]))?st.secsel[s.id]:-1;return `<h3 class="h-ic">${ic2(CATI[s.c]||'bag')}${tt(f.t)}</h3><div class="row" style="margin:-2px 0 8px;justify-content:flex-start"><span class="tag">${ok?'\u2713 ':''}${XT(ok?'v_own':s.own?'v_pend':'v_auto')}</span></div>${tx?`<p class="m yp-modehint">${ic2(md==='qty'?'plus':md==='one'?'radio':'check-circle',16)}${XT('sm_c_'+md)}</p>`:''}${secTabs(s)}<div class="yp-prods">${L.map((x,i)=>(cur>=0&&(x[7]||0)!==cur)?'':`<div class="yp-prod${cart[i]?' sel':''}"><div class="yp-img">${x[3]?`<img class="ph" alt="" loading="lazy" src="${x[3]}">`:artOld(s.c,(i+s.id)%3)}</div><div class="yp-body"><b>${ctr(x[0])}</b>${x[2]?`<span class="m">${ctr(x[2])}</span>`:''}<span class="yp-price" dir="ltr">${money(x[1])}${x[4]?' '+tt(UN[x[4]]):''}</span>${tx&&x[6]?`<span class="tag">${XT('pr_sold')}</span>`:tx&&md!=='qty'?`<button class="yp-pick${cart[i]?' on':''}" data-carts="${s.id}:${i}" aria-pressed="${!!cart[i]}">${cart[i]?'\u2713 '+XT('pr_picked'):XT('pr_pick')}</button>`:tx?`<div class="yp-qty"><button class="av" data-cartq="${s.id}:${i}" data-v="-1" aria-label="- ${ctr(x[0])}">\u2212</button><b>${cart[i]||0}</b><button class="av" data-cartq="${s.id}:${i}" data-v="1" aria-label="+ ${ctr(x[0])}">+</button></div>`:''}</div></div>`).join('')}</div>${bottomBlock(s)}`}

export const newsBlock=z=>z.news&&z.news.length?`<h3>${XT('nw_t')}</h3>${z.news.slice(0,3).map(n=>`<div class="li" style="flex-direction:column;align-items:flex-start;gap:4px"><span>${n.t}</span><span class="m">${new Date(n.w).toLocaleDateString(st.lang==='ar'?'ar':st.lang)}</span></div>`).join('')}`:'';

export const acList0=z=>{const a=z.x&&z.x.ac;return a?Object.keys(a).filter(k=>a[k]):(ACD[z.c]||[])};

export const acList=z=>{const L=acList0(z);return (z.x&&z.x.fs&&z.x.fs.off)?L.filter(k=>k!=='book'&&k!=='order'&&k!=='pay'):L};

export function actionBar(z){ensureP(z);const L=acList(z);if(!L.length)return'';const x=z.x||{},real=!!z.own,dg=dial(x.phone),wd=dial(x.wa||x.phone),ad=encodeURIComponent((x.addr||'')+' '+z.n),ok=u=>/^https:\/\//i.test(u||''),b=(c,ico,i,at)=>`<button class="yp-a ${c}" ${at}>${ico}${i}</button>`,lk=(c,ico,i,u)=>`<a class="yp-a ${c}" target="_blank" rel="noopener noreferrer" href="${u}">${ico}${i}</a>`,o=[],dm=(selTx(z)&&!selInfo(z).n)?' dim':'';
if(L.includes('book'))o.push(ok(x.bl)?lk('main',AI.book,tt(BKL[z.c]||BKL.shopping),x.bl):b('main'+dm,AI.book,tt(BKL[z.c]||BKL.shopping),`data-flow="book" data-fid="${z.id}"`));
if(L.includes('order'))o.push(ok(x.bl)?lk('main',AI.order,XT('a_order'),x.bl):b('main'+dm,AI.order,XT('a_order'),`data-flow="order" data-fid="${z.id}"`));
if(L.includes('pay'))o.push(ok(x.pl)?lk('',AI.pay,XT('a_pay'),x.pl):b(dm,AI.pay,XT('a_pay'),`data-flow="pay" data-fid="${z.id}"`));
if(L.includes('call'))o.push(real&&dg?`<a class="yp-a" href="tel:+${dg}">${AI.call}${XT('a_call')}</a>`:b('',AI.call,XT('a_call'),`data-flow="info" data-fid="${z.id}" data-k="call"`));
if(L.includes('wa'))o.push(real&&wd?lk('',AI.wa,'WhatsApp','https://wa.me/'+wd+(x.wam?'?text='+encodeURIComponent(unx(x.wam)):'')):b('',AI.wa,'WhatsApp',`data-flow="info" data-fid="${z.id}" data-k="wa"`));
if(L.includes('dir'))o.push(b('',AI.dir,XT('a_dir'),`data-flow="dir" data-fid="${z.id}"`));
return `<div class="yp-act" role="group" aria-label="${XT('ac_t')}">${o.join('')}</div>`}

export function infoCard(s){ensureP(s);const x=s.x||{},fs=x.fs||{},py=(x.py||[]).map(p=>XT('p_'+p)).join(' \u00b7 '),lg=(x.lg||[]).map(langNm).filter(Boolean).join(' \u00b7 '),rows=[['clock',t('hours'),hrsL(s.hrs||MK.hours),1]].concat(x.addr?[['map-pin',XT('f_addr'),ctr(x.addr),0]]:[],x.phone?[['phone',XT('f_phone'),x.phone,1]]:[],py?[['credit-card',t('payment'),py,0]]:[],lg?[['globe',XT('fl_lang'),lg,0]]:[],selTx(s)?[['shield-check',XT('fs_conf'),flConf(s)==='manual'?XT('fs_man'):XT('fs_auto'),0]]:[]);return `<div class="fl-info" style="margin:14px 0 6px"><h3 class="h-ic" style="margin-top:0">${ic2('info')}${XT('sv_inf')}</h3>${rows.map(r=>`<div class="li"><span class="li-l">${ic2(r[0])}${r[1]}</span><span class="m" dir="${r[3]?'ltr':'auto'}">${r[2]}</span></div>`).join('')}${fs.msg?`<p class="fl-note h-ic">${ic2('info')}<span>${fs.msg}</span></p>`:''}${fs.pol?`<p class="m" style="margin:6px 0 0">${XT('fl_pol')}: ${fs.pol}</p>`:''}</div>`}

export function detail(){const s=sv(st.detail),f=st.favs.has(s.id),sim=rank('',s.c).filter(x=>x.s.id!==s.id).slice(0,3);
 return `<button class="m" data-back style="padding:4px 0">${t('back')}</button><div class="dtg"><div class="o1">${galOf(s)}</div>
 <div class="o2"><h1 style="font-size:24px">${s.n}</h1><p class="m" style="margin:6px 0 12px">${rate(s)}<br>${meta(s)} ${s.sp?`<span class="tag">${t('sponsored')}</span>`:''}</p></div>
 <div class="o3"><div class="strip"><div><b>${s.o?t('open'):t('closed')}</b><span class="m">${s.o?t('until'):t('opensat')}</span></div><div><b>${st.sw.loc?s.d+' '+t('km'):'-'}</b><span class="m">${t('dist')}</span></div></div></div>
 <div class="o4"><h3 class="h-ic">${ic2('info')}${t('about')}</h3><p>${tt(s.t)}</p><p style="margin-top:8px;color:var(--t3);line-height:1.55">${tt(CL[s.c])}</p><h3>${t('highlights')}</h3>${HL[s.c].map(h=>`<div class="li"><span>${tt(h)}</span></div>`).join('')}${infoCard(s)}${fxBlock(s)}${xBlock(s)}${newsBlock(s)}</div>
 <div class="o5"><h3>${t('info')}</h3><div class="li"><span>${t('area')}</span><span class="m">${s.ex?t('multi'):(s.area?tt(s.area):t('r4s'))}</span></div><div class="li"><span>${t('booking')}</span><span class="m">${t('withp')}</span></div><div class="li"><span>${t('payment')}</span><span class="m">${t('paydirect')}</span></div>${s.ex?`<div class="empty" style="margin-top:14px">${t('illus_note')}</div>`:''}</div>
 <div class="o6"><h3>${t('similar')}</h3><div class="hs">${sim.map(x=>`<button class="hc" style="width:160px" data-open="${x.s.id}"><div class="a" style="height:80px">${artS(x.s)}${mono(x.s)}</div><div class="cb"><b style="font-size:14px">${x.s.n}</b><div class="m">${x.s.rv?stars(x.s.r)+' '+x.s.r:`<span class="tag">${t('new_tag')}</span>`}</div></div></button>`).join('')}</div></div>
 <div class="cta o7" style="margin:18px -18px -24px"><button class="btn2" data-fav="${s.id}">${f?t('unfav'):t('fav_b')}</button><button class="btn" data-launch="${s.id}">${t('open_s')}</button></div></div>`}
