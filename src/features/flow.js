// features/flow.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {navUpdate, render} from '../app/shell.js';
import {$, esc, fmtDur, phPH, tfmt, tmin} from '../core/dom.js';
import {XT, t, tt} from '../core/i18n.js';
import {AI, ic2} from '../core/icons.js';
import {YCC, st, MK} from '../core/market.js';
import {R} from '../core/runtime.js';
import {sv} from '../core/state.js';
import {BKL, ensureP} from '../data/catalog.js';
import {FMT, svList, touch} from './admin.js';
import {pwScore} from './auth.js';
import {prev} from './builder.js';
import {artOld} from './cards.js';
import {fres} from './favorites.js';
import {applyUnread, persist, rebuildFavs} from './generator.js';
import {gsRender} from './global-search.js';
import {actLog, actLogInfo, nst, tkStatus} from './notifications.js';
import {res} from './search.js';
import {selMode} from './service.js';
import {setlist} from './settings.js';
import {money} from './sponsor.js';
import {ctr, hrsL} from '../i18n/content.js';

export const flDA=z=>flDates(z).map(i=>{const dt=new Date(Date.now()+i*864e5);return {i,y:dt.getFullYear(),m:dt.getMonth(),d:dt.getDate()}});

export function flDateHtml(z){const A=flDA(z),cur=A.find(x=>x.i===+R.FL.d.date)||A[0],ys=[...new Set(A.map(x=>x.y))],ms=[...new Set(A.filter(x=>x.y===cur.y).map(x=>x.m))],ds=A.filter(x=>x.y===cur.y&&x.m===cur.m).map(x=>x.d),lg=st.lang==='ar'?'ar':st.lang,mn=m=>new Date(2024,m,1).toLocaleDateString(lg,{month:'long'}),wd=d=>new Date(cur.y,cur.m,d).toLocaleDateString(lg,{weekday:'short'}),sel=(id,l,o)=>`<label class="fl-dl"><span class="m">${l}</span><select class="in" id="${id}">${o}</select></label>`,op=(v,l,on)=>`<option value="${v}"${on?' selected':''}>${l}</option>`;return `<div class="fl-dgrid">${sel('fl_y',XT('fl_year'),ys.map(y=>op(y,y,y===cur.y)).join(''))}${sel('fl_m',XT('fl_month'),ms.map(m=>op(m,mn(m),m===cur.m)).join(''))}${sel('fl_d',XT('fl_day'),ds.map(d=>op(d,d+' \u00b7 '+wd(d),d===cur.d)).join(''))}</div><p class="fl-dsum" role="status" aria-live="polite">${flDayL(cur.i)}</p>`}

export function flDateSet(part,val){const z=sv(R.FL.id),A=flDA(z);const cur=A.find(x=>x.i===+R.FL.d.date)||A[0];let y=cur.y,m=cur.m,d=cur.d;if(part==='y'){y=+val;const ms=A.filter(x=>x.y===y);if(!ms.some(x=>x.m===m))m=ms[0].m;const ds=ms.filter(x=>x.m===m);if(!ds.some(x=>x.d===d))d=ds[0].d}else if(part==='m'){m=+val;const ds=A.filter(x=>x.y===y&&x.m===m);if(!ds.some(x=>x.d===d))d=ds[0].d}else d=+val;const hit=A.find(x=>x.y===y&&x.m===m&&x.d===d)||A[0];R.FL.d.date=hit.i;const tb=$('fl_tbox');if(tb)tb.innerHTML=flTimeHtml(z);const box=$('fl_dbox');if(box){const af=document.activeElement&&document.activeElement.id;box.innerHTML=flDateHtml(z);const e=af&&$(af);if(e)e.focus()}}

document.addEventListener('change',e=>{const el=e.target;if(R.FL&&el&&/^fl_[ymd]$/.test(el.id))flDateSet(el.id.slice(3),el.value)});

export const isFlex=z=>!!(z.x&&z.x.fs&&z.x.fs.mode==='flex');

export const flNights=z=>{const f=(z.x&&z.x.fs)||{};return {min:f.nmin||1,max:f.nmax||30}};

export function flSlotsFor(z,off){const f=(z.x&&z.x.fs)||{};if(f.custom&&Array.isArray(f.wk)){const d=f.wk[new Date(Date.now()+off*864e5).getDay()];if(d&&d.s&&d.s.length)return d.s}return flSlots(z)}

export function flFlexTimes(z){const f=(z.x&&z.x.fs)||{},fr=tmin(f.from||'09:00'),to=tmin(f.to||'18:00'),sp=+f.step||30,mn=(f.dur&&f.dur.length)?f.dur[0]:0,r=[];for(let m=fr;m+mn<=to;m+=sp)r.push(tfmt(m));return r.length?r:[tfmt(fr)]}

export function flFlexDurs(z,time){const f=(z.x&&z.x.fs)||{},to=tmin(f.to||'18:00'),t0=tmin(time);return (f.dur||[]).filter(v=>t0+v<=to)}

export function flTimeDef(z,off){if(isFlex(z)){const L=flFlexTimes(z);return L[Math.min(1,L.length-1)]||L[0]}const S=flSlotsFor(z,off);return S[1]||S[0]}

export function flTimeLabel(z,d){if(!(FLT[z.c]||FLT.shopping).b.includes('time'))return '';return (isFlex(z)&&d.dur)?d.time+' - '+tfmt(tmin(d.time)+ +d.dur):d.time}

export function flTimeHtml(z){const d=R.FL.d;if(isFlex(z)){const T=flFlexTimes(z);if(!T.includes(d.time))d.time=T[0];const U=flFlexDurs(z,d.time);if(U.length){if(!U.includes(+d.dur))d.dur=U[0]}else d.dur=0;return `<div class="fl-dgrid fl-tgrid"><label class="fl-dl"><span class="m">${XT('fl_start')}</span><select class="in" id="fl_t">${T.map(x=>`<option value="${x}"${x===d.time?' selected':''}>${x}</option>`).join('')}</select></label>${U.length?`<label class="fl-dl"><span class="m">${XT('fl_dur')}</span><select class="in" id="fl_u">${U.map(m=>`<option value="${m}"${m===+d.dur?' selected':''}>${fmtDur(m)}</option>`).join('')}</select></label>`:''}</div><p class="fl-dsum" role="status" aria-live="polite">${flTimeLabel(z,d)}</p>`}const S=flSlotsFor(z,+d.date);if(!S.includes(d.time))d.time=S[1]||S[0];return `<div class="chips" style="flex-wrap:wrap">${S.map(x=>`<button class="chip ${d.time===x?'on':''}" data-xf="time" data-v="${x}" aria-pressed="${d.time===x}">${x}</button>`).join('')}</div>`}

document.addEventListener('change',e=>{const el=e.target;if(R.FL&&el&&(el.id==='fl_t'||el.id==='fl_u')){const z=sv(R.FL.id);if(el.id==='fl_t')R.FL.d.time=el.value;else R.FL.d.dur=+el.value;const box=$('fl_tbox');if(box){const id=el.id;box.innerHTML=flTimeHtml(z);const e2=$(id);if(e2)e2.focus()}}});

export function flCopy(){const el=$('dr_addr'),v=el?el.value:'',sel=()=>{if(el&&el.select)el.select();R.FL.note=XT('dr_sel');flDraw()};try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(v).then(()=>{R.FL.note=XT('dr_copied');flDraw()},sel)}else sel()}catch(e){sel()}}

export function flShare(){const z=sv(R.FL.id),x=z.x||{};if(navigator.share)navigator.share({title:z.n,text:(x.addr||z.n)}).catch(()=>{})}

R.CART={};

export const flDotsHTML=(n,cur)=>`<div class="fl-dots" role="img" aria-label="${XT('fl_stp')} ${cur+1}/${n}">${Array.from({length:n},(_,i)=>`<i class="${i<=cur?'on':''}"></i>`).join('')}</div>`;

R.FL=null;

R.flT=null;

export const flSlots=z=>{const f=z.x&&z.x.fs,L=f&&f.slots&&f.slots.length?f.slots:null;return L||(z.c==='food'?['12:00','13:00','19:00','20:00','21:00']:['09:00','10:30','14:00','16:00','18:00'])};

export const flMax=z=>{const f=z.x&&z.x.fs;return Math.max(1,Math.min(50,+(f&&f.maxg)||20))};

export const flDay=i=>new Date(Date.now()+i*864e5).toLocaleDateString(st.lang==='ar'?'ar':st.lang,{weekday:'short',day:'numeric',month:'short'});

export const flBase=z=>{const q=R.FL.d.q||{},ks=Object.keys(q).filter(i=>q[i]>0&&z.items&&z.items[i]);let sub=ks.reduce((a,i)=>a+q[i]*z.items[i][1],0);if(!ks.length){const it=z.items&&z.items[R.FL.item!=null?R.FL.item:0],k=YCC.cur==='us'?1:10;sub=it?it[1]:50*k}return sub*(z.c==='hotel'?R.FL.d.nights:1)};

export function flInert(on){const ds=$('dsheet');['v','nav','top','dp','dsheet','sheet'].forEach(i=>{const e=$(i);if(!e)return;if(on)e.inert=true;else e.inert=(i==='dsheet'||i==='sheet')?false:!!(ds&&ds.classList.contains('on'))})}

export function flOpen(k,id,kk,item){const z=sv(id);if(!z)return;ensureP(z);const was=R.FL&&$('fsheet')&&$('fsheet').classList.contains('on');R.FL={k,id,kk,item:item==null?null:item,step:0,err:'',ts:0,op:was?R.FL.op:document.activeElement,d:{n:(st.user&&st.user.name)||'',ph:'',ad:'',from:'',to:'',nt:'',date:flDates(z)[0],time:flTimeDef(z,flDates(z)[0]),g:2,nights:flNights(z).min,dur:0,dm:'drive',q:R.CART[id]?{...R.CART[id]}:(item!=null?{[item]:1}:{}),mode:'deliv',amt:'dep',meth:'card',ref:'YV-'+Math.random().toString(36).slice(2,8).toUpperCase()}};flDraw(!was)}

export function flItemCard(z,idx,extra){const it=z.items&&z.items[idx];if(!it)return'';return `<div class="fl-item"><div class="fl-item-img">${it[3]?`<img alt="" loading="lazy" src="${it[3]}">`:artOld(z.c,idx%3)}</div><div class="fl-item-body"><b>${ctr(it[0])}</b>${it[2]?`<span class="m">${ctr(it[2])}</span>`:''}<span class="fl-item-price" dir="ltr">${money(it[1])}</span></div>${extra||''}</div>`}

export const FLT={food:{b:['date','time','g','nt'],gl:'fl_guests'},hotel:{b:['date','nights','g','nt'],gl:'fl_guests'},health:{b:['date','time','nt'],ntl:'fl_reason'},beauty:{b:['date','time','nt']},transport:{b:['from','to','time','g'],gl:'fl_pax'},travel:{b:['date','g','nt'],gl:'fl_trav'},fun:{b:['date','time']},home:{b:['date','ad','nt'],ntl:'fl_job'},shopping:{b:['date','time']},fuel:{b:['date','time']}};

export const flConf=z=>{const f=z.x&&z.x.fs;return (f&&f.conf)||(['health','home','travel'].includes(z.c)?'manual':'auto')};

export const flDayL=i=>new Date(Date.now()+i*864e5).toLocaleDateString(st.lang==='ar'?'ar':st.lang,{weekday:'long',day:'numeric',month:'long'});

export function flDates(z){const f=(z.x&&z.x.fs)||{},ah=+f.ahead||14,no=+f.notice||0,cl=Array.isArray(f.closed)?f.closed:[],r=[];for(let i=no;i<=ah+no&&r.length<70;i++){if(!cl.includes(new Date(Date.now()+i*864e5).getDay()))r.push(i)}return r.length?r:[no]}

export function selList(z,d,ro){const ks=Object.keys(d.q).filter(i=>d.q[i]>0&&z.items&&z.items[i]);if(!ks.length)return '';return `<h3 class="h-ic">${ic2('bag')}${XT('fl_sel')}</h3>${ks.map(i=>flItemCard(z,+i,(selMode(z)==='qty'||d.q[i]>1)?`<b class="fl-qty" dir="ltr">\u00d7${d.q[i]}</b>`:'')).join('')}${ro?'':`<button class="m" data-xf="close" style="text-decoration:underline;margin-top:6px">${XT('fl_edit')}</button>`}`}

export function mapCard(z){const x=z.x||{},ad=x.addr||z.n,h=(z.id*37)%50,px=110+h*2,py=60+(h%30),dst='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent((x.addr||'')+' '+z.n);return `<div class="fl-map"><svg viewBox="0 0 320 150" role="img" aria-label="${XT('fl_mapn')}" preserveAspectRatio="xMidYMid slice"><rect width="320" height="150" fill="var(--s1)"/><rect x="24" y="18" width="70" height="40" rx="6" fill="var(--s2)"/><rect x="214" y="92" width="80" height="42" rx="6" fill="var(--s2)"/><path d="M-10 118C60 96 120 132 200 104S300 70 340 84" fill="none" stroke="var(--st0)" stroke-width="10" stroke-linecap="round"/><g stroke="var(--ln)" stroke-width="5" stroke-linecap="round" fill="none"><path d="M0 40h320M0 78h320M0 122h320M60 0v150M150 0v150M240 0v150"/></g><g transform="translate(${px} ${py})"><path d="M0 0C-12-14-15-24-15-30a15 15 0 0 1 30 0c0 6-3 16-15 30z" fill="var(--t1)"/><circle cy="-30" r="6" fill="var(--bg)"/></g></svg><div class="fl-map-b"><b>${z.n}</b><span class="m">${ad}</span><span class="m">${XT('fl_mapn')}</span><a class="yp-a" target="_blank" rel="noopener noreferrer" href="${dst}">${AI.dir}${XT('a_dir')}</a></div></div>`}

export function flCheck(z,D){const k=R.FL.k,s=R.FL.step,F=(FLT[z.c]||FLT.shopping).b,fs=(z.x&&z.x.fs)||{};if(k==='book'&&s===0){if(F.includes('from')&&(D.from.trim().length<3||D.to.trim().length<3))return XT('fl_needf');if(F.includes('ad')&&D.ad.trim().length<4)return XT('fl_needa')}if(k==='order'&&s===0&&+fs.min>0){const L=z.items||[],sub=Object.keys(D.q).reduce((a,i)=>a+(D.q[i]>0&&L[i]?D.q[i]*L[i][1]:0),0);if(sub<+fs.min)return XT('fl_min')+' '+money(+fs.min)}return ''}

export function flBody(){const z=sv(R.FL.id),d=R.FL.d,_dn=(d.date=+d.date,flDates(z).includes(d.date)||(d.date=flDates(z)[0]),0),k=R.FL.k,s0=R.FL.step,T0=FLT[z.c]||FLT.shopping,F=T0.b,fs=(z.x&&z.x.fs)||{},manual=flConf(z)==='manual',us=YCC.cur==='us',chip=(on,at,l)=>`<button class="chip ${on?'on':''}" ${at} aria-pressed="${!!on}">${l}</button>`,stp=(at,v)=>`<div class="fl-st"><button class="av" data-xf="${at}" data-v="-1" aria-label="-">\u2212</button><b>${v}</b><button class="av" data-xf="${at}" data-v="1" aria-label="+">+</button></div>`,fld2=(id,l,v,ph,ty)=>`<label class="m" for="${id}" style="display:block;margin-top:12px">${l}</label><input class="in" id="${id}" data-fi="${id.slice(3)}" value="${esc(v)}" ${ph?`placeholder="${ph}"`:''} ${ty?`type="${ty}"`:''} autocomplete="off" style="margin-top:4px">`,sum=r=>r.map(x=>`<div class="li"><span>${x[0]}</span><span class="m">${x[1]}</span></div>`).join(''),err=R.FL.err?`<p class="m" role="alert" style="color:var(--ac)">${R.FL.err}</p>`:'',sel=selList(z,d,s0>0),mp=`<h3 class="h-ic">${ic2('map-pin')}${XT('fl_loc')}</h3>${mapCard(z)}`;let T='',h='',f='';
if(k==='info'){T=z.n;h=`<p>${R.FL.kk==='wa'?XT('fl_dwa'):XT('fl_dnum')}</p><p><b>${(z.x&&z.x.phone)||''}</b></p>`;f=`<button class="btn" data-xf="close">${XT('fl_done')}</button>`}
else if(k==='dir'){T=XT('a_dir');const x=z.x||{},okh=u=>/^https:\/\//i.test(u||''),MD=[['drive','driving',30,'dr_car','d'],['walk','walking',5,'dr_walk','w'],['transit','transit',20,'dr_transit','r'],['bike','bicycling',15,'dr_bike','w']],km=(st.sw.loc&&z.d!=null)?+z.d:null,eta=v=>Math.max(1,Math.round(km/v*60))+' min',cur=MD.find(m=>m[0]===(d.dm||'drive'))||MD[0],ad0=String(x.addr||'').trim(),q=encodeURIComponent((ad0?ad0+' ':'')+z.n),gm=okh(x.ln&&x.ln.lgm)?x.ln.lgm:'https://www.google.com/maps/dir/?api=1&destination='+q+'&travelmode='+cur[1],lkb=(c,u,l)=>`<a class="${c}" target="_blank" rel="noopener noreferrer" href="${u}">${l}</a>`;
h=mapCard(z)+`<h3 class="h-ic">${ic2('car')}${XT('dr_mode')}</h3><div class="chips" style="flex-wrap:wrap">${MD.map(m=>chip(cur===m,`data-xf="dmode" data-v="${m[0]}"`,XT(m[3])+(km!=null?' \u00b7 '+eta(m[2]):''))).join('')}</div><p class="fl-dsum" role="status">${km!=null?`${XT('dr_dist')}: ${km} ${t('km')} \u00b7 \u2248 ${eta(cur[2])}`:XT('dr_noloc')}</p><h3 class="h-ic">${ic2('map-pin')}${XT('f_addr')}</h3><div class="fl-addr"><input class="tin" id="dr_addr" readonly value="${ad0||z.n}" aria-label="${XT('f_addr')}"><button class="btn2" data-xf="copy">${XT('dr_copy')}</button>${navigator.share?`<button class="btn2" data-xf="share">${XT('dr_share')}</button>`:''}</div>${R.FL.note?`<p class="m" role="status">${R.FL.note}</p>`:''}${x.dn?`<h3 class="h-ic">${ic2('info')}${XT('dr_find')}</h3><div class="fl-info"><p style="margin:0">${x.dn}</p></div>`:''}<div class="li" style="margin-top:12px"><span class="li-l">${ic2('clock')}${t('hours')}</span><span class="m" dir="ltr">${hrsL(z.hrs||MK.defHrs)}</span></div><h3 class="h-ic">${ic2('map')}${XT('dr_open_in')}</h3><div class="fl-open">${lkb('btn',gm,'Google Maps')}${lkb('btn2','https://waze.com/ul?q='+q+'&navigate=yes','Waze')}${lkb('btn2','https://maps.apple.com/?daddr='+q+'&dirflg='+cur[4],'Apple Maps')}</div>`;f=`<button class="btn" data-xf="close">${XT('fl_done')}</button>`}
else if(k==='book'){T=tt(BKL[z.c]||BKL.shopping);const hot=z.c==='hotel',when=flDay(d.date)+(hot?' \u00b7 '+d.nights+' '+XT('fl_nights'):F.includes('time')?' \u00b7 '+flTimeLabel(z,d):''),rows=[[XT('fl_date'),when]].concat(F.includes('g')?[[XT(T0.gl||'fl_guests'),d.g]]:[],F.includes('from')?[[XT('fl_from'),esc(d.from)],[XT('fl_to'),esc(d.to)]]:[],F.includes('ad')?[[XT('fl_adh'),esc(d.ad)]]:[]);
if(s0===0){h=sel+`<h3 class="h-ic">${ic2('calendar')}${XT('fl_date')}</h3><div class="fl-dbox" id="fl_dbox">${flDateHtml(z)}</div>`+(F.includes('nights')?`<h3 class="h-ic">${ic2('bed')}${XT('fl_nights')}</h3>${stp('nights',d.nights)}`:'')+(F.includes('time')?`<h3 class="h-ic">${ic2('clock')}${XT('fl_time')}</h3><div id="fl_tbox">${flTimeHtml(z)}</div>`:'')+(F.includes('g')?`<h3 class="h-ic">${ic2('users')}${XT(T0.gl||'fl_guests')}</h3>${stp('g',d.g)}`:'')+(F.includes('from')?fld2('fl_from',XT('fl_from'),d.from)+fld2('fl_to',XT('fl_to'),d.to):'')+(F.includes('ad')?fld2('fl_ad',XT('fl_adh'),d.ad):'')+(F.includes('nt')&&fs.nt!==0?fld2('fl_nt',XT(T0.ntl||'fl_notes'),d.nt):'')+(F.includes('from')||F.includes('ad')?'':mp)+err;f=`<button class="btn" data-xf="next">${XT('fl_next')}</button>`}
else if(s0===1){h=sel+sum(rows.concat(z.c==='home'?[]:[[XT('fl_total'),money(flBase(z))]]))+fld2('fl_n',XT('fl_name'),d.n)+fld2('fl_ph',XT('fl_phone'),d.ph,phPH(),'tel')+err;f=`<button class="btn" data-xf="next">${manual?XT('fl_reqb'):XT('fl_confirm')}</button>`}
else{T=manual?XT('fl_req'):XT('fl_done_b');h=`<div class="fl-checkwrap">${AI.check}</div>${sel}<p>${XT('fl_ref')}: <b>${d.ref}</b></p>${sum(rows)}<p class="m">${manual?XT('fl_reqs'):XT('fl_sent')+' '+XT('fl_cancel')}</p>${F.includes('from')||F.includes('ad')?'':mp}`;f=`<button class="btn" data-xf="close">${XT('fl_done')}</button>`}}
else if(k==='order'){T=XT('a_order');const dvOk=fs.deliv!==0,pkOk=fs.pick!==0;if(d.mode==='deliv'&&!dvOk)d.mode='pick';if(d.mode==='pick'&&!pkOk)d.mode='deliv';const L2=z.items||[],sub=Object.keys(d.q).reduce((a,i)=>a+(d.q[i]>0&&L2[i]?d.q[i]*L2[i][1]:0),0),fee=d.mode==='deliv'?(fs.fee!==undefined&&fs.fee!==''?+fs.fee:(us?3:30)):0;
if(s0===0){h=sel+`<h3 class="h-ic">${ic2('truck')}${XT('fl_mode')}</h3><div class="chips">${dvOk?chip(d.mode==='deliv','data-xf="mode" data-v="deliv"',XT('fl_deliv')):''}${pkOk?chip(d.mode==='pick','data-xf="mode" data-v="pick"',XT('fl_pick')):''}</div>`+(d.mode==='pick'?mp:'')+err;f=`<button class="btn" data-xf="next">${XT('fl_next')} \u00b7 ${money(sub)}</button>`}
else if(s0===1){h=sel+(d.mode==='deliv'?fld2('fl_ad',XT('fl_addr'),d.ad):'')+fld2('fl_ph',XT('fl_phone'),d.ph,phPH(),'tel')+(fs.nt!==0?fld2('fl_nt',XT('fl_notes'),d.nt):'')+sum([[XT('fl_sub'),money(sub)],[XT('fl_fee'),money(fee)],[XT('fl_total'),money(sub+fee)]])+err;f=`<button class="btn" data-xf="next">${XT('fl_place')}</button>`}
else{T=XT('fl_t1');const pk=d.mode==='pick',st4=[XT('fl_t1'),XT('fl_t2'),pk?XT('fl_t3p'):XT('fl_t3'),pk?XT('fl_t4p'):XT('fl_t4')];h=`<p>${XT('fl_ref')}: <b>${d.ref}</b></p>${st4.map((l,i)=>{const stc=i<R.FL.ts?'done':i===R.FL.ts?'cur':'';return `<div class="li fl-trk ${stc}"><span class="fl-trkic">${stc==='done'?'\u2713':stc==='cur'?'<i class="fl-pulse"></i>':''}</span><span>${l}</span></div>`}).join('')}${pk?mp:''}`;f=`<button class="btn" data-xf="close">${XT('fl_done')}</button>`}}
else if(k==='pay'){T=XT('a_pay');const full=flBase(z),dp=+fs.dep||20,dep=Math.max(1,Math.round(full*dp/100)),amt=d.amt==='dep'?dep:full,dl=XT('fl_dep').replace('20',dp);
if(s0===0){h=sel+`<h3 class="h-ic">${ic2('credit-card')}${XT('fl_amt')}</h3><div class="chips" style="flex-wrap:wrap">${chip(d.amt==='dep','data-xf="amt" data-v="dep"',dl+' \u00b7 '+money(dep))}${chip(d.amt==='full','data-xf="amt" data-v="full"',XT('fl_full')+' \u00b7 '+money(full))}</div><h3 class="h-ic">${ic2('cash')}${XT('fl_meth')}</h3><div class="chips">${chip(d.meth==='card','data-xf="meth" data-v="card"',XT('fl_card'))}${chip(d.meth==='mob','data-xf="meth" data-v="mob"',XT('fl_mob'))}</div>`;f=`<button class="btn" data-xf="next">${XT('fl_next')}</button>`}
else if(s0===1){h=sel+`<h3>${XT('fl_tc')}</h3><input class="in" aria-label="${XT('fl_tc')}" value="4242 4242 4242 4242" disabled><div class="row" style="gap:8px"><input class="in" aria-label="MM/YY" value="12/30" disabled><input class="in" aria-label="CVC" value="123" disabled></div><p class="m">${XT('fl_pn')}</p>`;f=`<button class="btn" data-xf="pay" ${R.FL.proc?'disabled aria-busy="true"':''}>${R.FL.proc?`<span class="fl-spinner"></span>${XT('fl_proc')}`:XT('fl_pay')+' '+money(amt)}</button>`}
else{T=XT('fl_paid');h=`<div class="fl-checkwrap">${AI.check}</div><p>${XT('fl_ref')}: <b>${d.ref}</b></p>${sum([[XT('a_pay'),money(amt)],[XT('fl_meth'),d.meth==='card'?XT('fl_card'):XT('fl_mob')]])}<p class="m">${XT('fl_recp')}</p>`;f=`<button class="btn" data-xf="close">${XT('fl_done')}</button>`}}
return {T,h,f,z,steps:(k==='info'||k==='dir')?0:3}}

export function flDraw(open){let el=$('fsheet');if(!el){el=document.createElement('div');el.id='fsheet';$('app').appendChild(el)}const b=flBody();if(R.FL.step===2&&['book','order','pay'].includes(R.FL.k)){if(!R.FL.logged){R.FL.logged=1;actLog()}b.h+=`<p class="m">${XT('fl_tks')}</p>`;b.f=`<button class="btn2" data-xf="tickets">${XT('fl_tkb')}</button>`+b.f}else if((R.FL.k==='info'||R.FL.k==='dir')&&!R.FL.logged){R.FL.logged=1;actLogInfo()}const dir=R.FL._dir;R.FL._dir=null;const dirCls=dir==='f'?'flin-f':dir==='b'?'flin-b':'';
el.innerHTML=`<div class="fsb" data-xf="close"></div><div class="fsp" role="dialog" aria-modal="true" aria-label="${b.T}" tabindex="-1"><div class="fph"><button class="av" data-xf="close" aria-label="${XT('fl_bks')}">${AI.back}</button><div class="fph-t"><b>${b.z.n}</b><span class="m">${b.T}</span></div></div><div class="fsc"><div class="flb ${dirCls}">${b.steps?flDotsHTML(b.steps,R.FL.step):''}<h2 style="margin:4px 0 8px">${b.T}</h2>${b.h}<p class="m fl-demo">${XT('fl_demo')}</p></div></div><div class="fsf">${R.FL.step>0&&R.FL.step<2&&R.FL.k!=='info'&&!R.FL.proc?`<button class="btn2" data-xf="back"><span class="fl-back-ic">${AI.back}</span>${XT('fl_back')}</button>`:''}${b.f}</div></div>`;
el.classList.add('on');flInert(true);['dsheet','sheet','dp'].forEach(i=>{const e=$(i);if(e)e.classList.add('behind')});if(open)requestAnimationFrame(()=>{const p=el.querySelector('.fsp');if(p)p.focus({preventScroll:true})})}

export function flClose(){const el=$('fsheet');if(!el)return;clearInterval(R.flT);el.classList.remove('on');el.innerHTML='';flInert(false);['dsheet','sheet','dp'].forEach(i=>{const e=$(i);if(e)e.classList.remove('behind')});const o=R.FL&&R.FL.op;R.FL=null;setTimeout(()=>{if(o&&document.body.contains(o)&&o.focus)o.focus({preventScroll:true})},60)}

export function flAct(d){if(!R.FL){return}const D=R.FL.d,z=sv(R.FL.id),a=d.xf,v=d.v;R.FL.err='';R.FL.note='';
if(a==='close')return flClose();
if(a==='copy'){flCopy();return}if(a==='share'){flShare();return}
if(a==='tickets'){const r=R.FL.d.ref;flClose();st.detail=null;st.tab='notif';nst();st.nfl='tk';st.tko=r;render();return}
if(a==='date')D.date=+v;else if(a==='dmode')D.dm=v;else if(a==='time')D.time=v;else if(a==='g')D.g=Math.max(1,Math.min(flMax(z),D.g+ +v));else if(a==='nights')D.nights=Math.max(flNights(z).min,Math.min(flNights(z).max,D.nights+ +v));else if(a==='mode')D.mode=v;else if(a==='amt')D.amt=v;else if(a==='meth')D.meth=v;else if(a[0]==='q'&&a.length>1){const i=a.slice(1);D.q[i]=Math.max(0,Math.min(20,(D.q[i]||0)+ +v));if(R.FL.k==='order'){R.CART[R.FL.id]=R.CART[R.FL.id]||{};if(D.q[i])R.CART[R.FL.id][i]=D.q[i];else delete R.CART[R.FL.id][i]}}
else if(a==='back'){R.FL.step=Math.max(0,R.FL.step-1);R.FL._dir='b'}
else if(a==='next'&&(R.FL.err=flCheck(z,D))){}
else if(a==='next'){if(R.FL.k==='book'&&R.FL.step===1&&(D.n.trim().length<2||D.ph.replace(/\D/g,'').length<6))R.FL.err=XT('fl_need');else if(R.FL.k==='order'&&R.FL.step===0&&!Object.values(D.q).some(x=>x>0))R.FL.err='';else if(R.FL.k==='order'&&R.FL.step===1&&((D.mode==='deliv'&&D.ad.trim().length<4)||D.ph.replace(/\D/g,'').length<6))R.FL.err=D.mode==='deliv'&&D.ad.trim().length<4?XT('fl_needa'):XT('fl_need');else{if(R.FL.k==='order'&&R.FL.step===0&&!Object.values(D.q).some(x=>x>0)){}else{R.FL.step++;R.FL._dir='f';if(R.FL.k==='order'&&R.FL.step===2){R.FL.ts=0;clearInterval(R.flT);R.flT=setInterval(()=>{if(!R.FL||R.FL.step!==2||R.FL.k!=='order'){clearInterval(R.flT);return}R.FL.ts++;tkStatus(R.FL.d.ref,R.FL.ts);if(R.FL.ts>=3)clearInterval(R.flT);flDraw()},1600)}}}}
else if(a==='pay'){if(R.FL.proc)return;R.FL.proc=1;flDraw();setTimeout(()=>{if(!R.FL)return;R.FL.proc=0;R.FL.step=2;R.FL._dir='f';flDraw()},1300);return}
flDraw()}

document.addEventListener('input',e=>{const el=e.target;if(R.FL&&el&&el.dataset&&el.dataset.fi!==undefined)R.FL.d[el.dataset.fi]=el.value});

document.addEventListener('click',e=>{const t=e.target;if(!t||!t.classList)return;if(t.classList.contains('fsb'))flClose();else if(t.classList.contains('dsb')){const c=document.querySelector('#dsheet .dsx');if(c)c.click()}});

document.addEventListener('input',e=>{const _id=e.target.id||'';if(_id==='gs')gsRender(e.target.value);
 if(_id==='au_name')st.auth.name=e.target.value;if(_id==='au_email')st.auth.email=e.target.value;if(_id==='au_pwd'){st.auth.pwd=e.target.value;if(st.auth.mode==='reg'){const sc=pwScore(st.auth.pwd),b=$('au_bar'),l=$('au_lbl');if(b)b.style.width=[0,33,66,100][sc]+'%';if(l)l.textContent=t('au_str')+': '+['-',t('au_w'),t('au_f'),t('au_s')][sc]+'. '+t('au_hint')}}
 if(_id.startsWith('dr_')){const k=_id.slice(3),dr=st.studio.draft;dr[k]=+e.target.value;if(k==='rmin'&&dr.rmin>dr.rmax){dr.rmax=dr.rmin;const r=$('dr_rmax');if(r)r.value=dr.rmax;const l=$('lb_dr_rmax');if(l)l.textContent=FMT.r(dr.rmax)}if(k==='rmax'&&dr.rmax<dr.rmin){dr.rmin=dr.rmax;const r=$('dr_rmin');if(r)r.value=dr.rmin;const l=$('lb_dr_rmin');if(l)l.textContent=FMT.r(dr.rmin)}const lb=$('lb_'+_id);if(lb)lb.textContent=({rmin:FMT.r,rmax:FMT.r,qbias:FMT.q,dmax:FMT.d,open:FMT.p,sp:FMT.p,seed:String}[k]||String)(dr[k])}
 if(_id==='mt_favs'){R.CFG.favs=+e.target.value;rebuildFavs(R.CFG.favs);persist();const lb=$('lb_mt_favs');if(lb)lb.textContent=FMT.n(R.CFG.favs)}
 if(_id==='mt_unread'){R.CFG.unread=+e.target.value;applyUnread(R.CFG.unread);persist();navUpdate();const lb=$('lb_mt_unread');if(lb)lb.textContent=FMT.n(R.CFG.unread)}
 if(_id==='sv_q'){st.studio.q=e.target.value;st.studio.n=30;$('svlist').innerHTML=svList()}
 if(_id==='sc_name')st.studio.sn=e.target.value;if(_id==='pa_kw'){st.ps.kw=e.target.value}if(_id==='pa_gen'){st.ps.gen=e.target.value}
 if(_id.startsWith('pf_')){const k=_id.slice(3);st.ps[{name:'fn',desc:'fd',hours:'fh',url:'fu'}[k]]=e.target.value}
 if(_id==='sc_import')st.studio.si=e.target.value;
 if(_id.startsWith('ed_')){const x=sv(st.studio.edit),k=_id.slice(3),v=e.target.value;if(x){if(k==='name')x.n=esc(v);else if(k==='r')x.r=+v;else if(k==='q')x.q=+v;else if(k==='rv')x.rv=Math.max(0,Math.round(+v)||0);else if(k==='d')x.d=Math.max(0,+v||0);touch(x);const lb=$('lb_'+_id);if(lb)lb.textContent=(k==='r'?FMT.r:FMT.n)(v)}}
 const id=e.target.id;if(id==='sq'){st.sq=e.target.value;$('setlist').innerHTML=setlist()}if(id&&id.startsWith('u_'))st.user[id.slice(2)]=e.target.value;if(id&&id.startsWith('pw_'))st.pw[id.slice(3)]=e.target.value;if(id==='rp_txt')st.rtxt=e.target.value;if(id&&id.startsWith('a_')){st.add[id.slice(2)]=e.target.value;prev()}if(e.target.id==='fq'){st.fv.q=e.target.value;st.fv.n=15;fres()}if(e.target.id==='q'){st.q=e.target.value;res();const qc=$('qc');if(qc)qc.hidden=!st.q}});
