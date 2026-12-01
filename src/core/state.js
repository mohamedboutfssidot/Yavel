// core/state.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {tt} from './i18n.js';
import {MK, NCUR, S, st} from './market.js';
import {C} from '../data/catalog.js';

export const cat=id=>C.find(c=>c.id===id);

export const cn=id=>tt(cat(id).n);

export const sv=id=>S.find(s=>s.id===id);

export const act=()=>S.filter(s=>s.a);

export const unread=()=>st.nt.filter(n=>!n.r).length;

(function(){const NM=[[/driver is available/,'Bay Ride Taxi : un chauffeur est disponible à 3 min.','Bay Ride Taxi: يتوفر سائق على بعد 3 دقائق.'],[/weekend offer/,'Golden Gate Suites : offre week-end disponible dès ce soir.','Golden Gate Suites: عرض نهاية الأسبوع متاح من الليلة.'],[/menu is online/,'Mission Table : le menu du jour est en ligne.','Mission Table: قائمة اليوم متاحة الآن.'],[/spots left/,'Redwood Trek Tours : 3 places restantes pour la randonnée de samedi.','Redwood Trek Tours: بقيت 3 أماكن لرحلة السبت.']];st.nt.forEach(n=>{const en=typeof n.m==='string'?n.m:(n.m&&n.m.en&&!n.m.ar?n.m.en:null);if(en){const h=NM.find(x=>x[0].test(en));if(h)n.m={en,fr:h[1],ar:h[2]}}});const fz=S.filter(x=>x.c==='fuel').map(x=>x.id);if(!fz.length)return;for(let i=S.length-1;i>=0;i--)if(fz.includes(S[i].id))S.splice(i,1);st.nt=st.nt.filter(n=>!fz.includes(n.s));['recent','fav','fv','favs'].forEach(k=>{if(Array.isArray(st[k]))st[k]=st[k].filter(i=>!fz.includes(i))})})();

S.forEach(x=>{if(x.id===8||x.id===9)x.own=1;if(x.id===9){x.spp='plus';x.spst='active';x.sp=1;x.spd=19}});

S.forEach(x=>{st.uc[x.id]=(x.id*7)%23+(x.id<=NCUR?15:0);st.lo[x.id]=(x.id*13)%40+1});

export const LSget=k=>{try{return localStorage.getItem(k)}catch(e){return null}};

export const LSset=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};

export const isPro=()=>st.user.type==='pro';

export const CITY=MK.city;

export const CITYFULL=MK.cityFull;
