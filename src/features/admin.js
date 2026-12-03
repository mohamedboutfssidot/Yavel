// features/admin.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {esc} from '../core/dom.js';
import {t, tt} from '../core/i18n.js';
import {CHEV} from '../core/icons.js';
import {S, st, MK} from '../core/market.js';
import {R} from '../core/runtime.js';
import {LSget, cn, sv} from '../core/state.js';
import {C} from '../data/catalog.js';
import {artS, card, mono} from './cards.js';
import {vw} from './favorites.js';
import {CURVES} from './generator.js';
import {barsSvg} from './settings.js';

export const touch=x=>{x.gen=0;x.man=1};

export const rngRow=(id,label,val,min,max,step,fmt)=>`<div style="margin-top:14px"><div class="row"><label class="m" for="${id}">${label}</label><span class="m" id="lb_${id}" style="color:var(--t1)">${fmt(val)}</span></div><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" style="width:100%;accent-color:var(--t1);margin-top:6px"></div>`;

export const FMT={r:v=>(+v).toFixed(1),n:v=>String(Math.round(v)),p:v=>Math.round(v)+'%',q:v=>(v>0?'+':'')+Math.round(v),d:v=>(+v).toFixed(0)+' '+t('km'),k:v=>'x'+v};

export const stNote=()=>st.studio.msg?`<p class="m" style="margin:10px 0;color:var(--t1)">${esc(st.studio.msg)}</p>`:'';

export const stBack=(to,lbl)=>`<button class="m" ${to===null?'data-tab="settings"':'data-stp="'+to+'"'} style="padding:4px 0">${lbl||t('back')}</button>`;

export const SCN=()=>{try{return JSON.parse(LSget('yavel-scn')||'{}')}catch(e){return{}}};

export function studioP(){const P=st.studio.pg,Sx=st.studio;
 if(P==='catalog'){const dr=Sx.draft||(Sx.draft=JSON.parse(JSON.stringify(R.CFG))),tot=C.reduce((a,c)=>a+(dr.counts[c.id]||0),0);
  return stBack('')+`<h1>Catalog generator</h1><p class="m">Shape the services shown across Home, Categories, Search and Favorites. Curated and manually edited services are always kept.</p>${stNote()}
  <h3>Names</h3><div class="chips" style="padding-top:0">${[['local','Local'],['premium','Premium'],['modern','Modern']].map(s=>`<button class="chip ${dr.style===s[0]?'on':''}" data-dstyle="${s[0]}">${s[1]}</button>`).join('')}</div>
  <div style="margin-top:14px"><label class="m" for="dr_seed">Seed (same seed, same catalog)</label><div class="row" style="gap:8px"><input class="in" id="dr_seed" type="number" inputmode="numeric" value="${dr.seed}" style="margin-top:6px"><button class="btn2" data-dshuffle style="width:auto;margin:6px 0 0;padding:0 16px">Shuffle</button></div></div>
  ${rngRow('dr_rmin','Minimum rating',dr.rmin,1,5,.1,FMT.r)}${rngRow('dr_rmax','Maximum rating',dr.rmax,1,5,.1,FMT.r)}${rngRow('dr_qbias','Quality bias',dr.qbias,-15,15,1,FMT.q)}${rngRow('dr_dmax','Maximum distance',dr.dmax,2,20,1,FMT.d)}${rngRow('dr_open','Open now',dr.open,0,100,5,FMT.p)}${rngRow('dr_sp','Sponsored share',dr.sp,0,30,1,FMT.p)}
  <h3>Services per category <span class="m">(total ${tot})</span></h3>${C.map(c=>`<div class="li"><span>${tt(c.n)}<br><span class="m">${S.filter(x=>x.c===c.id&&!x.gen).length} curated or edited</span></span><span class="row" style="gap:6px"><button class="tg" data-dc="${c.id}:-5">-5</button><button class="tg" data-dc="${c.id}:-1">-1</button><b style="min-width:30px;text-align:center;color:var(--t1)">${dr.counts[c.id]||0}</b><button class="tg" data-dc="${c.id}:1">+1</button><button class="tg" data-dc="${c.id}:5">+5</button></span></div>`).join('')}
  <button class="btn" data-dapply style="margin-top:18px">Generate catalog</button><button class="btn2" data-dreset>Reset these settings</button>`}
 if(P==='metrics'){const my=S.filter(x=>x.own),views=my.reduce((a,x)=>a+vw(x),0),vals=CURVES[R.CFG.curve].map(v=>Math.round(v*R.CFG.scale));
  return stBack('')+`<h1>Metrics and numbers</h1><p class="m">Changes apply instantly to the partner dashboard, favorites and notifications.</p>${stNote()}
  <h3>Scale of partner numbers</h3><div class="chips" style="padding-top:0">${[.25,1,4,16].map(v=>`<button class="chip ${R.CFG.scale===v?'on':''}" data-mscale="${v}">x${v}</button>`).join('')}</div>
  <h3>Weekly curve</h3><div class="chips" style="padding-top:0">${[['steady','Steady'],['growth','Growth'],['spike','Spike']].map(c=>`<button class="chip ${R.CFG.curve===c[0]?'on':''}" data-mcurve="${c[0]}">${c[1]}</button>`).join('')}</div>
  <div class="pc" style="margin-top:12px">${barsSvg(vals)}</div><p class="m">Partner views (7 d) for the 2 demo services: ${views.toLocaleString('en-US')}</p>
  ${rngRow('mt_favs','Favorites of the demo user',R.CFG.favs,0,200,1,FMT.n)}${rngRow('mt_unread','Unread notifications',R.CFG.unread,0,9,1,FMT.n)}`}
 if(P==='services'||P==='edit'&&!sv(Sx.edit)){const q=(Sx.q||'').toLowerCase(),l=S.filter(x=>!q||x.n.toLowerCase().includes(q)||cn(x.c).toLowerCase().includes(q)).sort((a,b)=>a.id-b.id);
  return stBack('')+`<h1>Services editor</h1><p class="m">${S.length} services. Tap one to edit its fields.</p>${stNote()}<input class="in" id="sv_q" placeholder="Search by name or category" value="${esc(Sx.q||'')}" autocomplete="off"><div class="row" style="margin:10px 0"><span class="m" id="sv_n">${l.length} shown</span><button class="tg on" data-sadd>Add service</button></div><div id="svlist">${svList()}</div>`}
 if(P==='edit'){const x=sv(Sx.edit),sw=(k,l)=>`<div class="li"><span>${l}</span><button class="sw ${x[k]?'on':''}" data-esw="${k}" role="switch" aria-checked="${x[k]?'true':'false'}" aria-label="${l}"><i></i></button></div>`;
  return stBack('services')+`<h1>Edit service</h1><div style="pointer-events:none;margin-top:10px">${card({s:x})}</div>${stNote()}
  <div style="margin-top:14px"><label class="m" for="ed_name">Name</label><input class="in" id="ed_name" value="${esc(x.n.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>'))}" autocomplete="off"></div>
  <div style="margin-top:14px"><label class="m">Category</label><div class="chips wrap" style="padding-top:6px">${C.map(c=>`<button class="chip ${x.c===c.id?'on':''}" data-ecat="${c.id}">${tt(c.n)}</button>`).join('')}</div></div>
  ${rngRow('ed_r','Rating',x.r,1,5,.1,FMT.r)}${rngRow('ed_q','Quality score',x.q,40,100,1,FMT.n)}
  <div class="row" style="gap:10px;margin-top:14px"><div style="flex:1"><label class="m" for="ed_rv">Reviews</label><input class="in" id="ed_rv" type="number" inputmode="numeric" value="${x.rv}"></div><div style="flex:1"><label class="m" for="ed_d">Distance (${t('km')})</label><input class="in" id="ed_d" type="number" step="0.1" value="${x.d}"></div></div>
  <div style="margin-top:14px"><label class="m">Price range</label><div class="chips" style="padding-top:6px">${MK.priceChips.map(g=>`<button class="chip ${x.g===g?'on':''}" data-eprice="${g}">${g}</button>`).join('')}</div></div>
  ${sw('o','Open now')}${sw('sp','Sponsored')}${sw('a','Active')}${sw('ex','Illustrative brand')}
  <button class="btn" data-sopen style="margin-top:16px">Preview service page</button><button class="btn2" data-edup>Duplicate</button><button class="btn2" data-edel style="${Sx.confirm===x.id?'border-color:var(--ac);color:var(--ac)':''}">${Sx.confirm===x.id?'Tap again to delete':'Delete'}</button>`}
 if(P==='scenarios'){const sc=SCN(),names=Object.keys(sc);
  return stBack('')+`<h1>Scenarios and data</h1><p class="m">Save the catalog and numbers setup, share it as text, or restore the defaults.</p>${stNote()}
  <h3>Save current setup</h3><div class="row" style="gap:8px"><input class="in" id="sc_name" placeholder="Scenario name" value="${esc(Sx.sn)}" autocomplete="off" style="margin-top:0"><button class="btn2" data-scsave style="width:auto;margin:0;padding:0 18px">Save</button></div>
  <h3>Saved scenarios</h3>${names.length?names.map(n=>`<div class="li"><span>${esc(n)}</span><span class="row" style="gap:6px"><button class="tg on" data-scload="${esc(n)}">Load</button><button class="tg" data-scdel="${esc(n)}">Delete</button></span></div>`).join(''):'<p class="m">None yet.</p>'}
  <h3>Export and import</h3><button class="btn2" data-scexport style="margin-top:0">Export setup as text</button>${Sx.exp?`<textarea class="in" id="sc_exp" readonly style="font-size:12px;margin-top:10px" dir="ltr">${esc(Sx.exp)}</textarea>`:''}
  <textarea class="in" id="sc_import" placeholder="Paste a setup here" style="font-size:12px;margin-top:10px" dir="ltr">${esc(Sx.si)}</textarea><button class="btn2" data-scimport>Import</button>
  <h3>Reset</h3><button class="btn2" data-screset style="margin-top:0;${Sx.confirm==='reset'?'border-color:var(--ac);color:var(--ac)':''}">${Sx.confirm==='reset'?'Tap again to restore defaults':'Restore defaults'}</button>`}
 const pending=S.filter(x=>x.pend).length;
 return stBack(null,t('back'))+`<h1>Demo tools</h1><p class="m">Presenter tools to shape the demo catalog, numbers and scenarios. Changes apply instantly and are kept on this device.</p>${stNote()}
 <div class="stats"><div><b>${S.length}</b><span class="m">Services</span></div><div><b>${C.length}</b><span class="m">Categories</span></div><div><b>${R.CFG.seed}</b><span class="m">Seed</span></div><div><b>x${R.CFG.scale}</b><span class="m">Numbers scale</span></div></div>
 <h3>Scenario presets</h3><div class="chips wrap" style="padding-top:0">${[['pitch','Pitch (default)'],['launch','Launch'],['growth','Growth'],['scale','Scale']].map(p=>`<button class="chip" data-spreset="${p[0]}">${p[1]}</button>`).join('')}</div>
 <h3>Tools</h3>${[['catalog','Catalog generator','Names, ratings, distance, counts'],['metrics','Metrics and numbers','Scale, curve, favorites, alerts'],['services','Services editor','Edit, duplicate or delete services'],['scenarios','Scenarios and data','Save, export, import, reset']].map(r=>`<button class="li" data-stp="${r[0]}"><span>${r[1]}<br><span class="m">${r[2]}</span></span><span class="m" style="display:flex;align-items:center">${CHEV}</span></button>`).join('')}
 <button class="btn2" data-stlock style="margin-top:18px">Hide demo tools</button><p class="m" style="margin-top:8px">To show them again, tap the version number at the bottom of Settings 5 times.</p>`}

export function svList(){const Sx=st.studio,q=(Sx.q||'').toLowerCase(),l=S.filter(x=>!q||x.n.toLowerCase().includes(q)||cn(x.c).toLowerCase().includes(q)).sort((a,b)=>a.id-b.id);
 return l.slice(0,Sx.n).map(x=>`<button class="li" data-sedit="${x.id}" style="gap:12px;justify-content:flex-start"><span class="a" style="width:44px;height:44px;border-radius:var(--r2);overflow:hidden;flex:none">${artS(x)}${mono(x)}</span><span style="flex:1;min-width:0;text-align:start">${x.n}<br><span class="m">${cn(x.c)}, ${x.rv?x.r.toFixed(1):'-'}${x.sp?', sponsored':''}${x.a?'':', inactive'}${x.pend?', pending':''}${x.man?', edited':''}</span></span>${CHEV}</button>`).join('')+(l.length>Sx.n?`<button class="btn2" data-sshow>Show more (${l.length-Sx.n})</button>`:'')}
