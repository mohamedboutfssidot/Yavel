// "Ask Yavel": understands a request, then answers with the platform's own cards and actions.
import {st} from '../core/market.js';
import {act} from '../core/state.js';
import {ensureP} from '../data/catalog.js';
import {money} from './sponsor.js';
import {card} from './cards.js';
import {score} from './ranking.js';

const WORDS={transport:'taxi|ride|bus|voiture|طاكسي|تاكسي',food:'eat|food|dinner|lunch|pizza|burger|restaurant|manger|dîner|ماكلة|مطعم|عشاء',hotel:'hotel|hôtel|room|riad|فندق',travel:'trip|tour|voyage|flight|سفر',health:'doctor|pharmacy|dentist|médecin|pharmacie|طبيب|صيدلية',shopping:'shop|buy|store|acheter|magasin|نشري',beauty:'haircut|hair|salon|barber|nails|spa|coiffeur|coupe|حلاق|حسانة',fun:'cinema|game|leisure|loisir|سينما',home:'plumber|cleaning|repair|plombier|ménage|سباك|تنظيف'};
const T={en:['Ask Yavel','What do you need?','Haircut open now under $20','Searching…','results','No service matches. Try fewer conditions.','Understood without AI (offline mode)','Open now','Under','Nearest first','Cheapest first','Best rated'],
fr:['Demander à Yavel','De quoi avez-vous besoin ?','Coiffeur ouvert maintenant','Recherche…','résultats','Aucun service ne correspond. Retirez une condition.','Compris sans IA (mode hors ligne)','Ouvert','Moins de','Les plus proches','Les moins chers','Les mieux notés'],
ar:['اسأل Yavel','ماذا تحتاج؟','حلاق مفتوح الآن','جارٍ البحث…','نتائج','لا توجد خدمة مطابقة. جرّب شروطاً أقل.','بدون ذكاء اصطناعي','مفتوح الآن','أقل من','الأقرب','الأرخص','الأعلى تقييماً']};
const tx=()=>T[st.lang]||T.en;
const num=v=>Number.isFinite(+v)&&+v>0?+v:null;

export function localIntent(m){const s=m.toLowerCase(),price=s.match(/(?:under|max|moins de|أقل من)\s*\$?\s*(\d+)(?!\s*(?:km|mi))|\$\s*(\d+)/),km=s.match(/(\d+)\s*(?:km|mi)\b/);
 const category=Object.keys(WORDS).find(c=>new RegExp(WORDS[c],'i').test(s))||null;
 const ITEMS={haircut:'haircut|coiffeur|coupe|حلاق|حسانة',manicure:'manicure|nails|manucure',pizza:'pizza|بيتزا',burger:'burger'};
 const item=Object.keys(ITEMS).find(k=>new RegExp(ITEMS[k],'i').test(s));
 return{category,keyword:item||(category?'':s.trim()),openNow:/open|ouvert|مفتوح/.test(s),maxKm:km&&+km[1],minStars:/best|top|meilleur|أحسن/.test(s)?4.5:null,maxPrice:price&&+(price[1]||price[2]),sort:/cheap|pas cher|رخيص/.test(s)?'price':/near|close|proche|قريب/.test(s)?'near':'best'}}

export function findServices(i){const kw=String(i.keyword||'').toLowerCase(),cat=WORDS[i.category]?i.category:null,max=num(i.maxPrice),km=num(i.maxKm),stars=num(i.minStars);
 let list=act().filter(s=>(!cat||s.c===cat)&&(!i.openNow||s.o)&&(!km||s.d<=km)&&(!stars||s.r>=stars)).map(s=>{ensureP(s);const items=s.items||[],hit=kw?items.filter(x=>String(x[0]).toLowerCase().includes(kw)):[];return{s,hit,pool:hit.length?hit:items,k:score(s,'')}});
 if(kw){const m=list.filter(x=>x.hit.length||x.s.n.toLowerCase().includes(kw));if(m.length||!cat)list=m}
 list.forEach(x=>{const p=x.pool.filter(y=>y[1]>0&&(!max||y[1]<=max)).sort((a,b)=>a[1]-b[1]);x.item=p[0]});
 if(max)list=list.filter(x=>x.item);
 const by={rating:(a,b)=>b.s.r-a.s.r,near:(a,b)=>a.s.d-b.s.d,price:(a,b)=>(a.item?a.item[1]:1e9)-(b.item?b.item[1]:1e9)}[i.sort]||((a,b)=>b.k.t-a.k.t);
 return list.sort(by).slice(0,6)}

const el=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e};
function chips(i){const x=tx();return [WORDS[i.category]&&i.category,i.keyword,i.openNow&&x[7],num(i.maxKm)&&`${x[8]} ${num(i.maxKm)} km`,num(i.maxPrice)&&`${x[8]} ${money(num(i.maxPrice))}`,num(i.minStars)&&`★ ${num(i.minStars)}+`,{near:x[9],price:x[10],rating:x[11]}[i.sort]].filter(Boolean)}

async function ask(msg,out){const x=tx();out.replaceChildren(el('p','ask-note',x[3]));
 let intent,offline=false;
 try{const r=await fetch('/api/agent',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({message:msg})});if(!r.ok)throw 0;intent=(await r.json()).intent;if(!intent)throw 0}catch(e){intent=localIntent(msg);offline=true}
 const found=findServices(intent),tags=el('div','ask-chips');chips(intent).forEach(c=>tags.append(el('span','tag',String(c))));
 const res=el('div','ask-res');found.forEach((f,n)=>{const w=el('div','ask-item');w.innerHTML=card(f,n);if(f.item)w.append(el('p','ask-price',`${f.item[0]} · ${money(f.item[1])}`));res.append(w)});
 out.replaceChildren(tags,el('p','ask-note',found.length?`${found.length} ${x[4]}`:x[5]),res);if(offline)out.append(el('p','ask-note',x[6]))}

function open(){const x=tx(),host=document.getElementById('app'),box=el('div','ask-sheet'),f=el('form','ask-form'),inp=el('input',''),out=el('div','ask-out');
 box.dir=st.lang==='ar'?'rtl':'ltr';inp.placeholder=x[2];inp.maxLength=300;inp.setAttribute('aria-label',x[1]);
 const close=el('button','ask-x','×');close.type='button';close.onclick=()=>box.remove();
 f.append(inp,el('button','ask-go','→'));f.onsubmit=e=>{e.preventDefault();if(inp.value.trim())ask(inp.value.trim(),out)};
 box.append(close,el('h2','',x[1]),f,out);host.append(box);inp.focus();
 // A tap on a card is handled by the app (same service page, same confirmation steps); we only get out of the way.
 out.addEventListener('click',e=>{if(e.target.closest('[data-open]'))setTimeout(()=>box.remove(),0)})}

export function mountAsk(){const host=document.getElementById('app'),nav=document.getElementById('nav');if(!host||!nav)return;
 const b=el('button','ask-fab');b.type='button';b.onclick=open;host.append(b);
 // Write only on change: the observer watches the same tree.
 const sync=()=>{const label='✦ '+tx()[0],hide=nav.classList.contains('off')||!!st.detail;if(b.textContent!==label)b.textContent=label;if(b.hidden!==hide)b.hidden=hide};
 new MutationObserver(sync).observe(host,{attributes:true,childList:true,subtree:true});sync()}
mountAsk();
