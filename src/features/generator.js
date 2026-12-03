// features/generator.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {D3} from '../core/d3.js';
import {esc, hs} from '../core/dom.js';
import {t, tt} from '../core/i18n.js';
import {GEN, S, st, MK} from '../core/market.js';
import {R} from '../core/runtime.js';
import {CITY, LSget, LSset, cn} from '../core/state.js';
import {C, HL} from '../data/catalog.js';

export const CURVES={steady:[18,22,19,27,31,38,26],growth:[8,11,15,21,29,40,58],spike:[12,14,13,16,18,61,35]};

export const DEFCFG=()=>({seed:0,style:'local',counts:Object.assign({},GEN.T0),rmin:3.6,rmax:4.9,qbias:0,dmax:8,open:80,sp:0,scale:1,curve:'steady',favs:86,unread:3});

R.CFG=DEFCFG();

export function normCfg(o){const d=DEFCFG(),c=Object.assign({},d,o||{});c.counts=Object.assign({},d.counts,(o&&o.counts)||{});['seed','rmin','rmax','qbias','dmax','open','sp','scale','favs','unread'].forEach(k=>{c[k]=Number.isFinite(+c[k])?+c[k]:d[k]});
 if(!['local','premium','modern'].includes(c.style))c.style='local';if(!CURVES[c.curve])c.curve='steady';if(c.rmin>c.rmax){const tmp=c.rmin;c.rmin=c.rmax;c.rmax=tmp}
 C.forEach(x=>{c.counts[x.id]=Math.max(0,Math.min(120,Math.round(+c.counts[x.id]||0)))});c.favs=Math.max(0,Math.min(300,Math.round(c.favs)));c.unread=Math.max(0,Math.min(9,Math.round(c.unread)));return c}

export function loadCfg(){const raw=LSget('yavel-cfg');if(!raw)return false;try{R.CFG=normCfg(JSON.parse(raw));return true}catch(e){return false}}

export const persist=()=>LSset('yavel-cfg',JSON.stringify(R.CFG));

export const PREM=['House','Collective','Atelier','Club','Society','Residence','Maison','Studio'];

export const PRE=['No','Ve','Ko','Lu','Ze','Ar','Mi','Ta','Sa','Qu','El','Vi'];

export const MID=['va','ri','lo','na','zo','mi','ra','ke'];

export const END=['','x','n','o','ra','a'];

export function nameFor(style,cid,ci,i){const w=GEN.W[cid],A=w[0],B=w[1];
 if(style==='premium'){const n=A.length*PREM.length;return A[i%A.length]+' '+PREM[(Math.floor(i/A.length)+ci)%PREM.length]+(i>=n?' '+(Math.floor(i/n)+1):'')}
 if(style==='modern'){const n=PRE.length*MID.length;return PRE[(i+ci)%PRE.length]+MID[(i*5+ci)%MID.length]+END[(i*3+ci)%END.length]+(i>=n?' '+(Math.floor(i/n)+1):'')}
 const n=A.length*B.length;return A[i%A.length]+' '+B[Math.floor(i/A.length)%B.length]+(i>=n?' '+(Math.floor(i/n)+1):'')}

export function cleanRefs(){const ids=new Set(S.map(x=>x.id));st.favs=new Set([...st.favs].filter(i=>ids.has(i)));st.recent=st.recent.filter(i=>ids.has(i));st.nt=st.nt.filter(n=>ids.has(n.s));if(st.detail&&!ids.has(st.detail))st.detail=null;if(st.spId&&!ids.has(st.spId))st.spId=0}

export function generate(cfg){
 for(let i=S.length-1;i>=0;i--)if(S[i].gen)S.splice(i,1);
 let nid=S.reduce((m,x)=>Math.max(m,x.id),0)+1;const used=new Set(S.map(x=>x.n));
 C.forEach((c,ci)=>{const have=S.filter(x=>x.c===c.id).length,need=Math.max(0,(cfg.counts[c.id]||0)-have);let made=0;
  for(let i=0;made<need&&i<need*8+500;i++){const nm=nameFor(cfg.style,c.id,ci,i);if(used.has(nm))continue;used.add(nm);
   const h1=hs(cfg.seed,ci,i*4),h2=hs(cfg.seed,ci,i*4+1),h3=hs(cfg.seed,ci,i*4+2),h4=hs(cfg.seed,ci,i*4+3),id=nid++;
   S.push({id,n:nm,c:c.id,r:+(cfg.rmin+(h1%1000)/999*(cfg.rmax-cfg.rmin)).toFixed(1),rv:20+h2%300,d:+(.2+(h3%1000)/999*cfg.dmax).toFixed(1),p:55+h4%40,f:60+(h2>>>3)%35,q:Math.max(40,Math.min(100,60+(h3>>>4)%35+cfg.qbias)),sp:(h4>>>6)%100<cfg.sp?1:0,g:GEN.G[c.id],o:(h1>>>5)%100<cfg.open?1:0,t:GEN.D[c.id],u:'service'+id+'.example',a:1,gen:1});
   st.uc[id]=(id*7)%23;st.lo[id]=(id*13)%40+1;made++}});
 cleanRefs()}

export function rebuildFavs(n){const ids=S.filter(x=>x.a&&!x.pend).map(x=>x.id).sort((a,b)=>((a*7919)%1009)-((b*7919)%1009)),must=[4,1,5].filter(i=>S.some(x=>x.id===i));st.favs=new Set([...must,...ids.filter(i=>!must.includes(i))].slice(0,Math.max(0,n)))}

export const applyUnread=n=>st.nt.forEach((x,i)=>{x.r=i<n?0:1});

export function applyCfg(c){R.CFG=normCfg(c);generate(R.CFG);rebuildFavs(R.CFG.favs);applyUnread(R.CFG.unread);persist()}

export const PRESETS={pitch:()=>DEFCFG(),launch:()=>{const c=DEFCFG();C.forEach(x=>{c.counts[x.id]=Math.max(3,Math.round((GEN.T0[x.id]||0)*.35))});return Object.assign(c,{scale:.25,curve:'growth',favs:12,unread:2,sp:0})},growth:()=>Object.assign(DEFCFG(),{scale:4,curve:'growth',favs:48,unread:4,sp:6}),scale:()=>{const c=DEFCFG();C.forEach(x=>{c.counts[x.id]=Math.min(120,Math.round((GEN.T0[x.id]||0)*2))});return Object.assign(c,{scale:16,curve:'spike',favs:140,unread:6,sp:8,seed:3})}};

export function mkService(cid){const ci=Math.max(0,C.findIndex(c=>c.id===cid)),k=S.length,h1=hs(R.CFG.seed,ci,900+k),h2=hs(R.CFG.seed,ci,901+k),id=S.reduce((m,x)=>Math.max(m,x.id),0)+1;let nm,i=k;do{nm=nameFor(R.CFG.style,cid,ci,i++)}while(S.some(x=>x.n===nm));
 const s={id,n:nm,c:cid,r:+(R.CFG.rmin+(h1%1000)/999*(R.CFG.rmax-R.CFG.rmin)).toFixed(1),rv:20+h2%300,d:+(.2+(h2%1000)/999*R.CFG.dmax).toFixed(1),p:60,f:80,q:Math.max(40,Math.min(100,80+R.CFG.qbias)),sp:0,g:GEN.G[cid],o:1,t:GEN.D[cid],u:'service'+id+'.example',a:1,man:1};S.push(s);st.uc[id]=5;st.lo[id]=7;return s}

export const TPL={friendly:[D3("Welcome to {n}! We love helping you with {c}. {h} Come by or open us from Yavel, we are here {o}.","Bienvenue chez {n} ! Nous adorons vous aider pour {c}. {h} Passez nous voir ou ouvrez-nous depuis Yavel, nous sommes là {o}.","أهلاً بكم في {n}! يسعدنا خدمتكم في {c}. {h} زورونا أو افتحونا من Yavel، نحن متاحون {o}."),D3("Looking for {c}? {n} is ready for you. {h} We are here {o}.","Vous cherchez {c} ? {n} est prêt pour vous. {h} Nous sommes là {o}.","تبحث عن {c}؟ {n} جاهز لخدمتك. {h} نحن متاحون {o}.")],
 professional:[D3("{n} provides reliable {c} services in {a}. {h} Available {o}. Open the service from Yavel to book or order directly.","{n} propose des services de {c} fiables à {a}. {h} Disponible {o}. Ouvrez le service depuis Yavel pour réserver ou commander directement.","تقدّم {n} خدمات {c} موثوقة في {a}. {h} متاحة {o}. افتح الخدمة من Yavel للحجز أو الطلب مباشرة."),D3("At {n}, {c} comes first. {h} Find us in {a}, available {o}.","Chez {n}, {c} passe avant tout. {h} Retrouvez-nous à {a}, disponible {o}.","في {n} تأتي {c} أولًا. {h} تجدوننا في {a} ومتاحون {o}.")],
 premium:[D3("{n}: a refined {c} experience in {a}. {h} Open {o}.","{n} : une expérience {c} raffinée à {a}. {h} Ouvert {o}.","{n}: تجربة {c} راقية في {a}. {h} مفتوح {o}."),D3("Discover {n}, where {c} is done properly in {a}. {h} Open {o}.","Découvrez {n}, où {c} est fait dans les règles à {a}. {h} Ouvert {o}.","اكتشف {n} حيث تُقدَّم {c} بإتقان في {a}. {h} مفتوح {o}.")]};

export function genDesc(x){const P=st.ps,hl=HL[x.c],h=P.hl.filter(i=>hl[i]).map(i=>tt(hl[i]).replace(/\.$/,'')+'.').join(' ')+(P.kw.trim()?' '+t('as_spec')+': '+P.kw.trim()+'.':''),tp=TPL[P.tone][P.gseed%2],nm=esc(x.n).replace(/&amp;/g,'&').replace(/&quot;/g,'"');
 return tt(tp).replace('{n}',nm).replace('{c}',cn(x.c).toLowerCase()).replace('{a}',x.area?tt(x.area):CITY).replace('{h}',h).replace('{o}',(x.hrs||MK.defHrs)).replace(/\s+/g,' ').replace(' .','.').trim()}
