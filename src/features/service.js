// features/service.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {D3} from '../core/d3.js';
import {$, dial, unx} from '../core/dom.js';
import {XT, t, tt} from '../core/i18n.js';
import {AI, CATI, TGI, ic2, ic} from '../core/icons.js';
import {MK, st} from '../core/market.js';
import {R} from '../core/runtime.js';
import {sv} from '../core/state.js';
import {ACD, BKL, CL, FX, HL, SEC, SELM, UN, ensureP} from '../data/catalog.js';
import {artOld, artS, thumbOf, galOf, meta, mono, rate, stars} from './cards.js';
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

// ---------- Service page: products first, information behind the (i) icon ----------
function prodCtl(s,x,i,tx,md,cart,closed){if(!tx||x[6])return '';
 if(closed)return `<span class="svp-add dis" aria-hidden="true">${ic2('plus',20)}</span>`;
 const sel=!!cart[i];
 if(md!=='qty')return `<button class="svp-add${sel?' on':''}" data-carts="${s.id}:${i}" aria-pressed="${sel}" aria-label="${ctr(x[0])}">${ic2(sel?'check-circle':'plus',20)}</button>`;
 return cart[i]?`<div class="svp-qty"><button data-cartq="${s.id}:${i}" data-v="-1" aria-label="- ${ctr(x[0])}">\u2212</button><b>${cart[i]}</b><button data-cartq="${s.id}:${i}" data-v="1" aria-label="+ ${ctr(x[0])}">+</button></div>`:`<button class="svp-add" data-cartq="${s.id}:${i}" data-v="1" aria-label="+ ${ctr(x[0])}">${ic2('plus',20)}</button>`}

const prodImg=(s,x,i)=>x[3]?`<img class="ph" alt="" loading="lazy" src="${x[3]}">`:thumbOf(s);

function prodRow(s,x,i,tx,md,cart,closed){const sel=!!cart[i];
 return `<div class="svp-prod${sel||cart[i]?' sel':''}${closed?' dis':''}" style="--i:${Math.min(i,10)}"><div class="svp-pt"><b>${ctr(x[0])}</b>${x[2]?`<span class="svp-d">${ctr(x[2])}</span>`:''}<span class="svp-price" dir="ltr">${x[8]?`<s>${money(x[8])}</s> `:''}${money(x[1])}${x[4]?' '+tt(UN[x[4]]):''}</span>${tx&&x[6]?`<span class="tag">${XT('pr_sold')}</span>`:''}</div><div class="svp-pi"><div class="svp-img">${prodImg(s,x,i)}${x[9]?`<span class="svp-off">-${x[9]}%</span>`:''}</div>${prodCtl(s,x,i,tx,md,cart,closed)}</div></div>`}

// Best offers: a rail of cards (photo, badge, name, new price and old price, add button)
function offerRail(s,list,tx,md,cart,closed){const top=Math.max(...list.map(p=>p[0][9]||0));
 return `<div class="svp-ofh"><h2 class="svp-sec of">${ic('pricetag-outline',20)}${t('svp_offers')}</h2><span class="svp-upto">${t('svp_upto')} -${top}%</span></div><div class="svp-orail">${list.map(([x,i])=>`<div class="svp-oc${cart[i]?' sel':''}${closed?' dis':''}" style="--i:${Math.min(i,10)}"><div class="svp-oi">${prodImg(s,x,i)}<span class="svp-off">-${x[9]}%</span>${prodCtl(s,x,i,tx,md,cart,closed)}</div><b class="svp-on">${ctr(x[0])}</b><span class="svp-price" dir="ltr"><b>${money(x[1])}</b> <s>${money(x[8])}</s></span></div>`).join('')}</div>`}

function svpTabs(s,cur){const U=secUsed(s);if(U.length<2)return '';const sc=SEC[s.c]||[];return `<div class="svp-tabs" role="tablist" aria-label="${XT('pr_sec')}"><button class="svp-menu${cur<0?' on':''}" role="tab" aria-selected="${cur<0}" data-sect="${s.id}:-1" aria-label="${XT('sec_all')}">${ic('grid-outline',20)}</button><div class="svp-tl">${U.map(i=>`<button class="${cur===i?'on':''}" role="tab" aria-selected="${cur===i}" data-sect="${s.id}:${i}">${tt(sc[i]||D3('General','Général','عام'))}</button>`).join('')}</div></div>`}

function mainAct(z,closed){ensureP(z);const L=acList(z),x=z.x||{},ok=u=>/^https:\/\//i.test(u||''),dm=selInfo(z).n?'':' dim';
 if(closed)return `<button class="btn svp-cta" disabled>${t('closed')}</button>`;
 const k=['book','order','pay'].find(a=>L.includes(a));if(!k)return `<button class="btn svp-cta" data-launch="${z.id}">${t('open_s')}</button>`;
 const lab=k==='book'?tt(BKL[z.c]||BKL.shopping):k==='order'?XT('a_order'):XT('a_pay'),u=k==='pay'?x.pl:x.bl;
 return ok(u)?`<a class="btn svp-cta" target="_blank" rel="noopener noreferrer" href="${u}">${lab}</a>`:`<button class="btn svp-cta${dm}" data-flow="${k}" data-fid="${z.id}">${lab}</button>`}

function svpBar(s,closed){const tx=selTx(s);if(!tx)return `<div class="svp-bar" id="ypsel"><button class="btn svp-cta" data-launch="${s.id}">${t('open_s')}</button></div><p class="m yp-hint" id="yphint" role="status"></p>`;
 const q=selInfo(s),n=q.n,md=selMode(s);
 return `<div class="svp-bar${n?' on':''}" id="ypsel"><div class="svp-bs">${n?`<span class="svp-cnt" dir="ltr">${n}</span><span class="svp-sum"><b dir="ltr">${money(q.sub)}</b><button class="m" data-cartclr="${s.id}">${XT('sel_clr')}</button></span>`:`<span class="m">${XT(md==='one'?'sel_0o':'sel_0')}</span>`}</div>${mainAct(s,closed)}</div><p class="m yp-hint" id="yphint" role="status"></p>`}

function svpInfo(s,f,sim){const ok=s.own?!!s.ver:s.q>=85;return `<div class="svp-info" role="dialog" aria-label="${t('info')}"><div class="svp-ih"><button class="svp-ib bk" data-sinfo="0" aria-label="${t('back')}">${ic('arrow-forward-outline',20)}</button><div><h2>${t('info')}</h2><span class="m">${s.n}</span></div></div>
 <div class="svp-ibody"><span class="tag">${ok?'\u2713 ':''}${XT(ok?'v_own':s.own?'v_pend':'v_auto')}</span>
 <h3 class="h-ic">${ic2('info')}${t('about')}</h3><p>${tt(s.t)}</p><p style="margin-top:8px;color:var(--t3);line-height:1.55">${tt(CL[s.c])}</p>
 <div class="strip" style="margin-top:14px"><div><b>${s.o?t('open'):t('closed')}</b><span class="m">${s.o?t('until'):t('opensat')}</span></div><div><b>${st.sw.loc?s.d+' '+t('km'):'-'}</b><span class="m">${t('dist')}</span></div></div>
 <h3>${t('highlights')}</h3>${HL[s.c].map(h=>`<div class="li"><span>${tt(h)}</span></div>`).join('')}${infoCard(s)}
 ${acList(s).length?`<h3 class="h-ic">${ic2('bolt')}${XT('ac_t')}</h3>${actionBar(s)}`:''}${xBlock(s)}${newsBlock(s)}
 <h3>${t('info')}</h3><div class="li"><span>${t('area')}</span><span class="m">${s.ex?t('multi'):(s.area?tt(s.area):t('r4s'))}</span></div><div class="li"><span>${t('booking')}</span><span class="m">${t('withp')}</span></div><div class="li"><span>${t('payment')}</span><span class="m">${t('paydirect')}</span></div>${s.ex?`<div class="empty" style="margin-top:14px">${t('illus_note')}</div>`:''}
 <h3>${t('similar')}</h3><div class="hs">${sim.map(x=>`<button class="hc" style="width:160px" data-open="${x.s.id}"><div class="a" style="height:80px">${artS(x.s)}${mono(x.s)}</div><div class="cb"><b style="font-size:14px">${x.s.n}</b><div class="m">${x.s.rv?stars(x.s.r)+' '+x.s.r:`<span class="tag">${t('new_tag')}</span>`}</div></div></button>`).join('')}</div>
 <div class="cta" style="margin:18px 0 0"><button class="btn2" data-fav="${s.id}">${f?t('unfav'):t('fav_b')}</button><button class="btn" data-launch="${s.id}">${t('open_s')}</button></div></div></div>`}

export function detail(){const s=sv(st.detail),f=st.favs.has(s.id),sim=rank('',s.c).filter(x=>x.s.id!==s.id).slice(0,3);ensureP(s);
 const L=s.items||[],tx=selTx(s),md=selMode(s),cart=R.CART[s.id]||{},closed=!s.o,U=secUsed(s),cur=(st.secsel&&st.secsel[s.id]!==undefined&&U.includes(st.secsel[s.id]))?st.secsel[s.id]:-1,sc=SEC[s.c]||[],fresh=R.svpFresh;
 if(R.sinfo)return svpInfo(s,f,sim);
 if(fresh)setTimeout(()=>{R.svpFresh=0},1200);
 const idx=L.map((x,i)=>[x,i]),offers=cur<0?idx.filter(p=>p[0][9]):[],rest=idx.filter(p=>cur>=0?(p[0][7]||0)===cur:!p[0][9]);
 const groups=cur>=0||U.length<2?[[null,rest]]:U.map(si=>[si,rest.filter(p=>(p[0][7]||0)===si)]).filter(g=>g[1].length);
 const rows=(a)=>a.map(p=>prodRow(s,p[0],p[1],tx,md,cart,closed)).join('');
 return `<div class="svp${fresh?' fresh':''}${closed?' is-closed':''}"><div class="svp-cover"><div class="svp-art">${galOf(s)}</div><button class="svp-ib bk" data-back aria-label="${t('back')}">${ic('arrow-forward-outline',20)}</button><div class="svp-tools"><button class="svp-ib" data-sinfo="1" aria-label="${t('info')}">${ic2('info',20)}</button><button class="svp-ib${f?' on':''}" data-fav="${s.id}" aria-pressed="${f}" aria-label="${f?t('unfav'):t('fav_b')}">${ic(f?'heart':'heart-outline',20)}</button></div></div>
 <div class="svp-id"><span class="svp-logo" aria-hidden="true">${(s.n.replace(/[^A-Za-zÀ-ÿ ]/g,'').split(' ').filter(Boolean).slice(0,2).map(w=>w[0]).join('')||'Y').toUpperCase()}</span><div class="svp-idt"><h1>${s.n}</h1><div class="svp-rate">${rate(s)}</div><p class="m">${meta(s)} ${s.sp?`<span class="tag">${t('sponsored')}</span>`:''}</p></div></div>
 ${closed?`<div class="svp-closed" role="status">${ic2('clock',20)}<span><b>${t('closed')}.</b> ${t('opensat')}</span></div>`:`<div class="svp-openl" role="status"><i></i><b>${t('open')}</b><span class="m">${t('until')}</span></div>`}
 ${svpTabs(s,cur)}<div class="svp-prods">${offers.length?offerRail(s,offers,tx,md,cart,closed):''}${groups.map(g=>`${g[0]!==null?`<h2 class="svp-sec">${tt(sc[g[0]]||D3('General','Général','عام'))}</h2>`:''}${rows(g[1])}`).join('')}${L.length?'':`<div class="empty" style="margin:18px 0">${t('no_active')}</div>`}</div>${svpBar(s,closed)}</div>`}
