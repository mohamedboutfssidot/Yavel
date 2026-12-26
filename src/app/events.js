// app/events.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {OB} from '../data/catalog.js';
import {launch, render, showLocOverlay} from './shell.js';
import {WEB, WEBEN} from '../core/config.js';
import {D3} from '../core/d3.js';
import {GEO, clearLocation, lookupPlace, requestLocation} from '../core/geo.js';
import {AG, agApprove, agDecline, agentClear, agentSet, demoAgent} from '../features/agent.js';
import {$, esc, tmin} from '../core/dom.js';
import {t, tt} from '../core/i18n.js';
import {GEN, MK, S, freshAdd, st} from '../core/market.js';
import {R} from '../core/runtime.js';
import {LSget, LSset, sv} from '../core/state.js';
import {ACD, TG, ensureP} from '../data/catalog.js';
import {SCN, touch} from '../features/admin.js';
import {aiCheck, aiDesc} from '../features/ai.js';
import {psReport, psSel} from '../features/analytics.js';
import {USERS, authSubmit, enterAfterAuth, sess} from '../features/auth.js';
import {applyTpl, fsOf, submitAdd, tgl} from '../features/builder.js';
import {flAct, flOpen} from '../features/flow.js';
import {DEFCFG, PRESETS, applyCfg, cleanRefs, mkService, persist} from '../features/generator.js';
import {cxPanel, lpPhone, lpStep, lpsPanel, rkRender, rkStars} from '../features/landing.js';
import {nst, tkCancel} from '../features/notifications.js';
import {editSvc} from '../features/partner.js';
import {applyLang, applyTheme} from '../features/prefs.js';
import {RM, rcEnd, rcGo, rcSchedule, rcUser} from '../features/rotator.js';
import {capOf, selInfo, selMode, selNeed, selTx} from '../features/service.js';
import {planDays} from '../features/sponsor.js';

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,keep=$('v').scrollTop;
 if(d.go){const g=(WEB&&d.go==='login')?'landing':d.go;if(g==='landing')LSset('yavel-session','');st.scr=g;st.detail=null;st.admin=false;if(g==='app')st.tab='home';if(g==='loc')st.locState='ask'}
 else if(d.next!==undefined){st.ob<OB.length-1?st.ob++:st.scr='login'} else if(d.obgo!==undefined){const n=+d.obgo;if(n>=0&&n<OB.length)st.ob=n}
 else if(d.lang){if(WEBEN)return;st.lang=d.lang;applyLang()}
 else if(d.themetoggle!==undefined){st.theme=st.theme==='dark'?'light':'dark';applyTheme()}
 else if(d.theme){st.theme=d.theme;applyTheme()}
 else if(d.mode!==undefined)st.mode=st.mode==='login'?'reg':'login';
 else if(d.sp!==undefined){st.sp=d.sp||null;st.ok={};st.faq=-1;st.pw={cur:'',new:'',conf:''};st.detail=null;st.admin=false}
 else if(d.agset!==undefined){agentSet(d.agset,!(d.agset==='on'?AG.on:d.agset==='auto'?AG.auto:AG.scopes[d.agset]))}
 else if(d.agtry!==undefined){demoAgent()}
 else if(d.agok!==undefined){const p=agApprove(d.agok);if(p&&(p.action==='book'||p.action==='order')){flOpen(p.action,p.sid);return}}
 else if(d.agno!==undefined){agDecline(d.agno)}
 else if(d.agclr!==undefined){agentClear()}
 else if(d.sw){if(d.sw==='loc'){if(st.sw.loc&&(GEO.status==='found'||GEO.status==='far')){st.sw.loc=0;clearLocation()}else{showLocOverlay();return}}else st.sw[d.sw]=st.sw[d.sw]?0:1}
 else if(d.saveprof!==undefined){st.ok.profile=1}
 else if(d.savepw!==undefined){const w=st.pw;if(w.cur&&w.new.length>=8&&w.new===w.conf){st.ok.pwd=1;st.pw={cur:'',new:'',conf:''}}else st.ok.pwd=-1}
 else if(d.outothers!==undefined){st.dev=['this']}
 else if(d.dl!==undefined){st.ok.dl=1}
 else if(d.faq!==undefined){st.faq=st.faq===+d.faq?-1:+d.faq}
 else if(d.clear!==undefined){st.hist=[];st.recent=[]}
 else if(d.report!==undefined){if(st.rtxt.trim()){st.ok.report=1;st.rtxt=''}}
 else if(d.tab){st.tab=d.tab;st.sp=null;st.studio.msg='';if(d.tab==='demo'){st.studio.pg=null;st.studio.edit=0}if(d.tab==='studio'){st.ps.pg=null;st.ps.msg=''}st.cc=null;st.detail=null;st.admin=false}
 else if(d.search!==undefined){st.tab='search';st.q='';st.detail=null}
 else if(d.pq){st.tab='search';st.q=d.pq;st.detail=null}
 else if(d.cc!==undefined){st.cc=d.cc||null}
 else if(d.fl)st.fl[d.fl]=st.fl[d.fl]?0:1;
 else if(d.open){if(st.tab==='search'&&st.q.trim().length>1){const qq=st.q.trim();st.hist=[qq,...st.hist.filter(h=>h!==qq)].slice(0,6);st.sc++}st.detail=+d.open;st.admin=false;R.sinfo=false;R.svpFresh=1}
 else if(d.back!==undefined){st.detail=null;st.admin=false;R.sinfo=false}
 else if(d.sinfo!==undefined){R.sinfo=d.sinfo==='1'}
 else if(d.admin!==undefined)st.admin=true;
 else if(d.tog){const s=sv(+d.tog);s.a=s.a?0:1}
 else if(d.fav){const i=+d.fav;st.favs.has(i)?st.favs.delete(i):st.favs.add(i)}
 else if(d.notif!==undefined){const n=st.nt[+d.notif];n.r=1;nst();if(n.ty==='act'&&st.tks.some(x=>x.ref===n.ref)){st.nfl='tk';st.tko=n.ref}else st.detail=n.s}
 else if(d.readall!==undefined)st.nt.forEach(n=>n.r=1);
 else if(d.sort){st.fv.sort=d.sort;st.fv.n=15}
 else if(d.fcat!==undefined){st.fv.cat=d.fcat||null;st.fv.n=15}
 else if(d.more!==undefined)st.fv.n+=15;
 else if(d.rcat!==undefined){st.rv.cat=d.rcat||null;st.rv.n=15}
 else if(d.rmore!==undefined)st.rv.n+=15;
 else if(d.newadd!==undefined){st.add=freshAdd();st.tab='add';st.detail=null;st.admin=false}
 else if(d.acat){st.add.cat=d.acat;st.add.sm=''}  else if(d.asm!==undefined){st.add.sm=d.asm}
 else if(d.aprice){st.add.price=d.aprice}
 else if(d.aarea){st.add.area=d.aarea}
 else if(d.apic!==undefined){st.add.pv=+d.apic}
 else if(d.aty){st.auth.ty=d.aty}  else if(d.iadd!==undefined){st.add.nit=Math.min(12,(st.add.nit==null?3:st.add.nit)+1)}  else if(d.idel!==undefined){const n=st.add.nit==null?3:st.add.nit;if(n>1){delete st.add['i'+(n-1)+'n'];delete st.add['i'+(n-1)+'p'];st.add.nit=n-1}}  else if(d.flow!==undefined){const zz=sv(+d.fid);if(zz&&(d.flow==='book'||d.flow==='order'||d.flow==='pay')&&selTx(zz)&&!selInfo(zz).n){selNeed();return}flOpen(d.flow,+d.fid,d.k);return}  else if(d.xf!==undefined){flAct(d);return}  else if(d.jump){const el=document.getElementById(d.jump);if(el)el.scrollIntoView({behavior:RM()?'auto':'smooth',block:'start'});return}  else if(d.vieworder!==undefined){flOpen('order',+d.vieworder);return}  else if(d.bookitem){const bp=d.bookitem.split(':');flOpen('book',+bp[0],undefined,+bp[1]);return}  else if(d.sect!==undefined){const p=d.sect.split(':');st.secsel=st.secsel||{};st.secsel[p[0]]=+p[1]}  else if(d.carts!==undefined){const cp=d.carts.split(':'),cid=cp[0],ci=cp[1],zz=sv(+cid),md=zz?selMode(zz):'multi';R.CART[cid]=R.CART[cid]||{};if(R.CART[cid][ci])delete R.CART[cid][ci];else{if(md==='one')R.CART[cid]={};R.CART[cid][ci]=1}}  else if(d.cartclr!==undefined){delete R.CART[d.cartclr]}  else if(d.cartq){const cp=d.cartq.split(':'),cid=cp[0],cidx=cp[1];R.CART[cid]=R.CART[cid]||{};R.CART[cid][cidx]=Math.max(0,Math.min(capOf(cid,cidx),(R.CART[cid][cidx]||0)+ +d.v));if(!R.CART[cid][cidx])delete R.CART[cid][cidx]}  else if(d.awa!==undefined){st.add.wasame=st.add.wasame===0?1:0}  else if(d.nf!==undefined){nst();st.nfl=d.nf}  else if(d.tkopen!==undefined){nst();st.tko=st.tko===d.tkopen?'':d.tkopen}  else if(d.tkgo!==undefined){nst();st.nfl='tk';st.tko=d.tkgo}  else if(d.tkcancel!==undefined){tkCancel(d.tkcancel)}  else if(d.aidesc!==undefined){aiDesc();return}  else if(d.aichk!==undefined){aiCheck();return}  else if(d.aiimgdel!==undefined){(st.add.aiImgs||[]).splice(+d.aiimgdel,1)}  else if(d.ablk!==undefined){const k=(st.add.step||0)===1?'ablk':'blk';st.add[k]=st.add[k]===d.ablk?'':d.ablk}  else if(d.ablko!==undefined){const k=(st.add.step||0)===1?'ablk':'blk';st.add[k]=d.ablko;setTimeout(()=>{const e=$('blk-'+d.ablko);if(e&&e.scrollIntoView)e.scrollIntoView({block:'start',behavior:'smooth'})},0)}  else if(d.astep!==undefined){st.add.step=+d.astep;setTimeout(()=>{const e=$('astp');if(e&&e.scrollIntoView)e.scrollIntoView({block:'start'})},0)}  else if(d.tpl!==undefined){applyTpl(d.tpl==='demo')}  else if(d.isold!==undefined){const k='i'+d.isold+'s';st.add[k]=st.add[k]?0:1}  else if(d.editstep!==undefined){const p=d.editstep.split(':');editSvc(+p[0]);st.add.step=+p[1]}  else if(d.fsoff!==undefined){const x=sv(+d.fsoff);if(x){ensureP(x);x.x=x.x||{};x.x.fs=x.x.fs||{};x.x.fs.off=x.x.fs.off?0:1}}  else if(d.afs!==undefined){const p=d.afs.split(':'),A=st.add;if(p[0]==='conf')A.fsconf=p[1];else if(p[0]==='dep')A.fsdep=+p[1];else if(p[0]==='deliv'){A.fsdeliv=A.fsdeliv===0?1:0;if(A.fsdeliv===0&&A.fspick===0)A.fspick=1}else if(p[0]==='pick'){A.fspick=A.fspick===0?1:0;if(A.fspick===0&&A.fsdeliv===0)A.fsdeliv=1}else if(p[0]==='ahead')A.fsahead=+p[1];else if(p[0]==='notice')A.fsnotice=+p[1];else if(p[0]==='closed'){const c=Array.isArray(A.fsclosed)?[...A.fsclosed]:[],i=+p[1],k=c.indexOf(i);if(k>=0)c.splice(k,1);else if(c.length<6)c.push(i);A.fsclosed=c}else if(p[0]==='nt')A.fsnt=A.fsnt===0?1:0;else if(p[0]==='off')A.fsoff=A.fsoff?0:1;else if(p[0]==='mode')A.fsmode=p[1];else if(p[0]==='slot'){const tm=p.slice(1).join(':'),c=fsOf(A).slots,i=c.indexOf(tm);if(i>=0)c.splice(i,1);else c.push(tm);c.sort((x,y)=>tmin(x)-tmin(y));A.fsslots=c.join(', ')}else if(p[0]==='custom'){A.fscustom=A.fscustom?0:1;if(A.fscustom)for(let i=0;i<7;i++)if(A['fswk'+i+'o']===undefined)A['fswk'+i+'o']=(A.fsclosed||[]).includes(i)?0:1}else if(p[0]==='wk'){const k='fswk'+p[1]+'o';A[k]=A[k]===0?1:0;if(![0,1,2,3,4,5,6].some(i=>A['fswk'+i+'o']!==0))A[k]=1}else if(p[0]==='step')A.fsstep=+p[1];else if(p[0]==='dur'){const c=Array.isArray(A.fsdur)?[...A.fsdur]:[],m=+p[1],i=c.indexOf(m);if(i>=0)c.splice(i,1);else c.push(m);A.fsdur=c}}  else if(d.aact!==undefined){const on=st.add.acx?st.add.ac:Object.fromEntries((ACD[st.add.cat]||[]).map(k=>[k,1]));st.add.ac={...on,[d.aact]:!on[d.aact]};st.add.acx=1}  else if(d.rpp!==undefined){R.rc.hold=!R.rc.hold;const hb=document.querySelector('.rcpp');if(hb){hb.classList.toggle('held',!!R.rc.hold);hb.setAttribute('aria-pressed',String(!!R.rc.hold));hb.setAttribute('aria-label',R.rc.hold?t('resume'):t('pause'))}if(R.rc.hold)clearTimeout(R.rc.t);else rcSchedule(400);return}  else if(d.rstep!==undefined){rcUser();rcGo(R.rc.i+(+d.rstep),true);rcEnd();return}  else if(d.editsvc!==undefined){editSvc(+d.editsvc)}  else if(d.post!==undefined){const x=sv(+d.post),el=document.getElementById('pn_'+d.post),v=el?el.value.trim():'';if(x&&v.length>2){(x.news=x.news||[]).unshift({t:esc(v),w:Date.now()});st.nt.unshift({s:x.id,m:D3(x.n+': update posted.',x.n+' : actualité publiée.',x.n+': تم نشر تحديث.'),w:'now',r:0})}}  else if(d.verify!==undefined){const x=sv(+d.verify);if(x){x.ver=1;st.nt.unshift({s:x.id,m:D3(x.n+' is now verified by its owner.',x.n+' est maintenant vérifié par son propriétaire.',x.n+' تم التحقق منه من المالك.'),w:'now',r:0})}}  else if(d.pdel!==undefined){st.add.photos.splice(+d.pdel,1)}  else if(d.pfdel!==undefined){delete st.add['i'+d.pfdel+'f']}  else if(d.alg!==undefined){tgl(st.add.lg,d.alg)}  else if(d.apy!==undefined){tgl(st.add.py,d.apy)}  else if(d.atg!==undefined){const v=(TG[st.add.cat]||[])[+d.atg];if(v)tgl(st.add.tg,v)}  else if(d.acct){st.user.type=d.acct;try{const us=JSON.parse(LSget('yavel-users')||'{}'),em=(LSget('yavel-session')||'').toLowerCase();if(us[em]){us[em].ty=d.acct;LSset('yavel-users',JSON.stringify(us))}}catch(e){}}  else if(d.fillex!==undefined){Object.assign(st.add,{...MK.example,err:{}})}
 else if(d.submit!==undefined){submitAdd()}
 else if(d.pause){const x=sv(+d.pause);x.a=x.a?0:1}
 else if(d.approve){const x=sv(+d.approve);x.pend=0;x.a=1}
 else if(d.reject){const x=sv(+d.reject);x.pend=0;x.a=0;x.rej=1}
 else if(d.locallow!==undefined){st.locState='finding';requestLocation().then(f=>{if(st.scr!=='loc')return;if(f==='found'||f==='far'){st.sw.loc=1;st.locState=f;lookupPlace().then(()=>{if(st.scr==='loc'||st.scr==='push')render()});render();setTimeout(()=>{if(st.scr==='loc'){st.scr='push';render()}},f==='found'?1400:2800)}else{st.sw.loc=0;st.locState=f;render()}})}
 else if(d.locskip!==undefined){st.sw.loc=0;clearLocation();st.scr='push'}
 else if(d.locclose!==undefined){const o=$('ov');o.className='';o.innerHTML=''}
 else if(d.pushallow!==undefined){st.sw.n_offers=1;st.sw.n_remind=1;st.scr='app';st.tab='home';LSset('yavel-onb','1')}
 else if(d.pushskip!==undefined){st.sw.n_offers=0;st.sw.n_remind=0;st.scr='app';st.tab='home';LSset('yavel-onb','1')}
 else if(d.locon!==undefined){showLocOverlay();return}
 else if(d.aplan){st.add.plan=d.aplan}
 else if(d.mplan){st.sm.plan=d.mplan}
 else if(d.sponsor){st.spId=+d.sponsor;st.sm={plan:'plus'};st.tab='sponsor';st.detail=null}
 else if(d.spstart!==undefined){const x=sv(st.spId);x.spp=st.sm.plan;x.spd=planDays(x.spp);x.spst=x.pend?'pending':'active';x.sp=x.pend?0:1}
 else if(d.sppause!==undefined){const x=sv(st.spId);x.spst='paused';x.sp=0}
 else if(d.spresume!==undefined){const x=sv(st.spId);x.spst=x.pend?'pending':'active';x.sp=x.pend?0:1}
 else if(d.spextend!==undefined){const x=sv(st.spId);x.spd+=planDays(x.spp)}
 else if(d.spcancel!==undefined){const x=sv(st.spId);x.spst='none';x.sp=0;x.spp='none';x.spd=0}
 else if(d.qclear!==undefined){st.q=''}
 else if(d.gocat){st.tab='cats';st.cc=d.gocat;st.q=''}
 else if(d.vtap!==undefined){const now=Date.now(),S0=st.studio;S0.taps=(now-S0.t0>3000?0:S0.taps)+1;S0.t0=now;if(S0.taps>=5&&!S0.on){S0.on=true;LSset('yavel-studio','1');S0.msg='Demo tools are visible again, under Preferences.'}}
 else if(d.stlock!==undefined){st.studio.on=false;LSset('yavel-studio','0');st.studio.pg=null;st.tab='settings'}
 else if(d.stp!==undefined){const S0=st.studio;S0.pg=d.stp||null;S0.msg='';S0.confirm=0;if(d.stp==='catalog')S0.draft=JSON.parse(JSON.stringify(R.CFG));if(d.stp==='services')S0.edit=0}
 else if(d.spreset){applyCfg(PRESETS[d.spreset]());st.studio.msg='Preset applied: '+d.spreset+', '+S.length+' services.'}
 else if(d.dstyle){st.studio.draft.style=d.dstyle}
 else if(d.dshuffle!==undefined){st.studio.draft.seed=1+Math.floor(Math.random()*9000)}
 else if(d.dc){const p=d.dc.split(':'),dr=st.studio.draft;dr.counts[p[0]]=Math.max(0,Math.min(120,(dr.counts[p[0]]||0)+(+p[1])))}
 else if(d.dapply!==undefined){applyCfg(st.studio.draft);st.studio.draft=JSON.parse(JSON.stringify(R.CFG));st.studio.msg='Catalog generated: '+S.length+' services.'}
 else if(d.dreset!==undefined){st.studio.draft=DEFCFG()}
 else if(d.mscale){R.CFG.scale=+d.mscale;persist()}
 else if(d.mcurve){R.CFG.curve=d.mcurve;persist()}
 else if(d.sadd!==undefined){const x=mkService('food');st.studio.pg='edit';st.studio.edit=x.id;st.studio.msg='New service created. Edit its fields below.'}
 else if(d.sedit){st.studio.pg='edit';st.studio.edit=+d.sedit;st.studio.confirm=0;st.studio.msg=''}
 else if(d.sshow!==undefined){st.studio.n+=30}
 else if(d.ecat){const x=sv(st.studio.edit);x.c=d.ecat;x.g=GEN.G[d.ecat];touch(x)}
 else if(d.eprice){const x=sv(st.studio.edit);x.g=d.eprice;touch(x)}
 else if(d.esw){const x=sv(st.studio.edit);x[d.esw]=x[d.esw]?0:1;touch(x)}
 else if(d.sopen!==undefined){st.detail=st.studio.edit}
 else if(d.edup!==undefined){const x=sv(st.studio.edit),id=S.reduce((m,y)=>Math.max(m,y.id),0)+1,c=Object.assign({},x,{id,n:x.n+' Copy',gen:0,man:1,own:0,pend:0,pv:undefined});S.push(c);st.uc[id]=st.uc[x.id]||0;st.lo[id]=7;st.studio.edit=id;st.studio.msg='Duplicated.'}
 else if(d.edel!==undefined){const S0=st.studio;if(S0.confirm===S0.edit){const i=S.findIndex(x=>x.id===S0.edit);if(i>=0)S.splice(i,1);cleanRefs();S0.pg='services';S0.edit=0;S0.confirm=0;S0.msg='Service deleted.'}else S0.confirm=S0.edit}
 else if(d.scsave!==undefined){const n=(st.studio.sn||'').trim();if(n){const sc=SCN();sc[n]=R.CFG;LSset('yavel-scn',JSON.stringify(sc));st.studio.msg='Saved "'+n+'".';st.studio.sn=''}else st.studio.msg='Enter a scenario name first.'}
 else if(d.scload){const sc=SCN();if(sc[d.scload]){applyCfg(sc[d.scload]);st.studio.msg='Loaded "'+d.scload+'": '+S.length+' services.'}}
 else if(d.scdel){const sc=SCN();delete sc[d.scdel];LSset('yavel-scn',JSON.stringify(sc));st.studio.msg='Deleted.'}
 else if(d.scexport!==undefined){st.studio.exp=JSON.stringify(R.CFG);st.studio.msg='Copy the text below to share this setup.'}
 else if(d.scimport!==undefined){try{const o=JSON.parse(st.studio.si);if(!o||typeof o!=='object')throw 0;applyCfg(o);st.studio.si='';st.studio.msg='Setup imported: '+S.length+' services.'}catch(e){st.studio.msg='That text is not a valid setup.'}}
 else if(d.screset!==undefined){if(st.studio.confirm==='reset'){applyCfg(DEFCFG());st.studio.confirm=0;st.studio.msg='Defaults restored: '+S.length+' services.'}else st.studio.confirm='reset'}
 else if(d.psec){st.ps.sec=d.psec;st.ps.exp=''}
 else if(d.psvc!==undefined){st.ps.svc=+d.psvc;st.ps.exp='';st.ps.gen=''}
 else if(d.prange){st.ps.range=+d.prange;st.ps.exp=''}
 else if(d.pgo!==undefined){const P=st.ps,x=P.svc?sv(P.svc):null;P.pg=d.pgo||null;P.msg='';P.err={};P.gen='';if(d.pgo==='edit'&&x){P.fn=x.n.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>');P.fd=(tt(x.t)||'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>');P.fh=x.hrs||MK.defHrs;P.fu='https://'+x.u;P.fg=x.g}if(d.pgo==='assist'){P.gseed=0}}
 else if(d.pfg){st.ps.fg=d.pfg}
 else if(d.pfsave!==undefined){const P=st.ps,x=sv(P.svc),E={};if(P.fn.trim().length<2)E.name=1;if(P.fd.trim().length<10)E.desc=1;if(!/^https:\/\/[^\s.]+\.[^\s]{2,}$/i.test(P.fu.trim()))E.url=1;P.err=E;
  if(!Object.keys(E).length){let host=P.fu.trim();try{host=new URL(host).host}catch(e){}const dd=esc(P.fd.trim());x.n=esc(P.fn.trim());x.t=D3(dd,dd,dd);x.hrs=esc(P.fh.trim()||MK.defHrs);x.u=esc(host);x.g=P.fg;P.msg=t('saved')}}
 else if(d.ptone){st.ps.tone=d.ptone;st.ps.gen=''}
 else if(d.phl!==undefined){const P=st.ps,i=+d.phl,k=P.hl.indexOf(i);k>=0?P.hl.splice(k,1):P.hl.length<3&&P.hl.push(i);P.gen=''}
 else if(d.pgen!==undefined){st.ps.gen=''}
 else if(d.pregen!==undefined){st.ps.gseed++;st.ps.gen=''}
 else if(d.puse!==undefined){const P=st.ps,x=sv(P.svc),dd=esc((P.gen||'').trim());if(dd.length>=10){x.t=D3(dd,dd,dd);P.msg=t('as_done')}}
 else if(d.pexport!==undefined){st.ps.exp=psReport(psSel(),st.ps.range)}
 else if(d.rgo!==undefined){rcGo(+d.rgo);rcUser();rcEnd();return}
 else if(d.phs!==undefined){lpPhone(+d.phs);return}
 else if(d.lstep!==undefined){lpStep(+d.lstep);return}
 else if(d.rkw){const p=d.rkw.split(':'),i0=+p[0],v0=+p[1];R.lpw[i0]=R.lpw[i0]===v0?v0-1:v0;rkStars();rkRender();return}
 else if(d.rkreset!==undefined){R.lpw=[5,3,2,2,1,1];rkStars();rkRender();return}
 else if(d.lcat){R.lpCat=d.lcat;document.querySelectorAll('.cxt button').forEach(b=>b.classList.toggle('on',b.dataset.lcat===R.lpCat));const p=$('cxp');p.innerHTML=cxPanel(R.lpCat);p.classList.remove('swa');void p.offsetWidth;p.classList.add('swa');return}
 else if(d.lps){R.lpR=+d.lps;document.querySelectorAll('.lps-seg button').forEach(b=>b.classList.toggle('on',+b.dataset.lps===R.lpR));const p=$('lps');p.innerHTML=lpsPanel(R.lpR);p.classList.remove('swa');void p.offsetWidth;p.classList.add('swa');return}
 else if(d.dclose!==undefined){st.detail=null;R.sinfo=false}
 else if(d.gsall!==undefined){st.tab='search';st.q=d.gsall;st.detail=null;st.cc=null}
 else if(d.lmenu!==undefined){const h=$('lnav');if(h)h.classList.toggle('open');return}  else if(d.lgo){const hh=$('lnav');if(hh)hh.classList.remove('open');const el=document.getElementById('sec-'+d.lgo);if(el&&el.scrollIntoView)el.scrollIntoView({behavior:RM()?'auto':'smooth',block:'start'});return}
 else if(d.lauth){st.scr='auth';st.auth={mode:d.lauth,err:{},name:'',email:'',pwd:'',msg:'',show:0}}
 else if(d.lapp!==undefined){const em=sess(),us=USERS();if(em&&us[em]){st.user.name=us[em].n;st.user.type=us[em].ty||'pro';st.user.email=em;st.user.user=em.split('@')[0]}enterAfterAuth()}
 else if(d.lq!==undefined){LSset('yavel-session','guest');st.scr='app';st.tab='search';st.q=d.lq;st.detail=null}
 else if(d.ldemo!==undefined||d.asocial!==undefined){LSset('yavel-session','guest');enterAfterAuth()}
 else if(d.lback!==undefined){st.scr='landing'}
 else if(d.amode){st.auth.mode=d.amode;st.auth.err={};st.auth.msg=''}
 else if(d.ashow!==undefined){st.auth.show=st.auth.show?0:1}
 else if(d.aforgot!==undefined){st.auth.msg=t('au_forgot_ok')}
 else if(d.asubmit!==undefined){authSubmit()}
 else if(d.launch){launch(+d.launch);return}
 else if(d.close!==undefined){$('sheet').classList.remove('on');return}
 else return;
 render();$('v').scrollTop=(d.open||d.tab||d.go||d.search!==undefined||d.pq||d.cc!==undefined)?0:keep;if(d.search!==undefined||d.pq||d.qclear!==undefined)$('q')?.focus();if(d.themetoggle!==undefined){const tb=document.querySelector('[data-themetoggle]');if(tb)tb.classList.add('spin')}});
