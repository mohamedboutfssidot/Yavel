// "Ask Yavel": understands a request, then answers with the platform's own cards and actions.
import {st} from '../core/market.js';
import {act} from '../core/state.js';
import {ensureP,hasOffer,offerPct} from '../data/catalog.js';
import {money} from './sponsor.js';
import {card} from './cards.js';
import {AG,agentCall,agentSet,agApprove} from './agent.js';
import {acList} from './service.js';
import {score} from './ranking.js';
import {AI,ic} from '../core/icons.js';

const WORDS={transport:'taxi|ride|bus|voiture|طاكسي|تاكسي',food:'eat|food|dinner|lunch|pizza|burger|restaurant|manger|dîner|ماكلة|مطعم|عشاء',hotel:'hotel|hôtel|room|riad|فندق',travel:'trip|tour|voyage|flight|سفر',health:'doctor|pharmacy|dentist|médecin|pharmacie|طبيب|صيدلية',shopping:'shop|buy|store|acheter|magasin|نشري',beauty:'haircut|hair|salon|barber|nails|spa|coiffeur|coupe|حلاق|حسانة',fun:'cinema|game|leisure|loisir|سينما',home:'plumber|cleaning|repair|plombier|ménage|سباك|تنظيف'};
const T={en:['Ask Yavel','What do you need?','Haircut open now under $20','Searching…','results','No service matches. Try fewer conditions.','Understood without AI (offline mode)','Open now','Under','Nearest first','Cheapest first','Best rated'],
fr:['Demander à Yavel','De quoi avez-vous besoin ?','Coiffeur ouvert maintenant','Recherche…','résultats','Aucun service ne correspond. Retirez une condition.','Compris sans IA (mode hors ligne)','Ouvert','Moins de','Les plus proches','Les moins chers','Les mieux notés'],
ar:['اسأل Yavel','ماذا تحتاج؟','حلاق مفتوح الآن','جارٍ البحث…','نتائج','لا توجد خدمة مطابقة. جرّب شروطاً أقل.','بدون ذكاء اصطناعي','مفتوح الآن','أقل من','الأقرب','الأرخص','الأعلى تقييماً']};
const tx=()=>T[st.lang]||T.en;
const num=v=>Number.isFinite(+v)&&+v>0?+v:null;

export function localIntent(m){const s=m.toLowerCase(),price=s.match(/(?:under|max|moins de|أقل من)\s*\$?\s*(\d+)(?!\s*(?:km|mi))|\$\s*(\d+)/),km=s.match(/(\d+)\s*(?:km|mi)\b/);
 const category=Object.keys(WORDS).find(c=>new RegExp(WORDS[c],'i').test(s))||null;
 const ITEMS={haircut:'haircut|coiffeur|coupe|حلاق|حسانة',manicure:'manicure|nails|manucure',pizza:'pizza|بيتزا',burger:'burger',salad:'salad|salade|سلطة'};
 const item=Object.keys(ITEMS).find(k=>new RegExp(ITEMS[k],'i').test(s));
 const action=/whats ?app|واتساب/.test(s)?'whatsapp':/\border\b|command|اطلب|طلبية/.test(s)?'order':/\bbook|réserv|احجز/.test(s)?'book':/direction|itinéraire|الطريق/.test(s)?'directions':/\bcall\b|appel|اتصل/.test(s)?'call':/favou?rite|\bsave\b|favori|المفضلة/.test(s)?'favorite':null;
 const offers=/offer|deal|discount|promo|réduction|عرض|تخفيض/.test(s);
 if(offers)return{action,category,offers,keyword:'',openNow:false,maxKm:null,minStars:null,maxPrice:null,sort:'offers'};
 return{action,category,keyword:item||(category?'':s.trim()),openNow:/open|ouvert|مفتوح/.test(s),maxKm:km&&+km[1],minStars:/best|top|meilleur|أحسن/.test(s)?4.5:null,maxPrice:price&&+(price[1]||price[2]),sort:/worst|lowest rated|pire|moins bien|أسوأ|اسوأ|خايب/.test(s)?'worst':/cheap|pas cher|رخيص/.test(s)?'price':/near|close|proche|قريب/.test(s)?'near':'best'}}

export function findServices(i){const kw=String(i.keyword||'').toLowerCase(),cat=WORDS[i.category]?i.category:null,max=num(i.maxPrice),km=num(i.maxKm),stars=num(i.minStars);
 let list=act().filter(s=>(!cat||s.c===cat)&&(!(i.openNow||i.action==='book'||i.action==='order')||s.o)&&(!['book','order','whatsapp'].includes(i.action)||acList(s).includes(i.action==='whatsapp'?'wa':i.action))&&(!km||s.d<=km)&&(!stars||s.r>=stars)&&(!i.offers||hasOffer(s))).map(s=>{ensureP(s);const items=s.items||[],hit=kw?items.filter(x=>String(x[0]).toLowerCase().includes(kw)):[];return{s,hit,pool:i.offers&&items.some(x=>x[9])?items.filter(x=>x[9]):hit.length?hit:kw?[]:items,k:score(s,'')}});
 if(kw){const m=list.filter(x=>x.hit.length||x.s.n.toLowerCase().includes(kw));if(m.length||!cat)list=m}
 list.forEach(x=>{const p=x.pool.filter(y=>y[1]>0&&(!max||y[1]<=max)).sort((a,b)=>a[1]-b[1]);x.item=p[0]});
 if(max)list=list.filter(x=>x.item);
 const by={offers:(a,b)=>offerPct(b.s)-offerPct(a.s),worst:(a,b)=>a.s.r-b.s.r,rating:(a,b)=>b.s.r-a.s.r,near:(a,b)=>a.s.d-b.s.d,price:(a,b)=>(a.item?a.item[1]:1e9)-(b.item?b.item[1]:1e9)}[i.sort]||((a,b)=>b.k.t-a.k.t);
 return list.sort(by).slice(0,6)}

const el=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e};
const A={en:{steps:['Understanding your request','Searching','Ranking and comparing'],best:'Best match',low:'lowest rated',deal:'biggest discount',offers:'Offers',why:'Why: ',top:'highest rated',near:'closest',cheap:'lowest price',rank:'top of the ranking',compare:'Compare',book:'Book',order:'Order',whatsapp:'WhatsApp',price:'Price',choose:'Choose items',directions:'Directions',call:'Call',favorite:'Save',allow:'Allow Yavel to act for you (you still confirm)',confirm:'Confirm',cancel:'Cancel',ready:'The agent prepared',saved:'Saved to favorites',fail:'Not possible: ',open:'Open',closed:'Closed'},
fr:{steps:['Compréhension de la demande','Recherche','Classement et comparaison'],best:'Meilleur choix',low:'la moins bien notée',deal:'la plus grosse remise',offers:'Offres',why:'Pourquoi : ',top:'la mieux notée',near:'la plus proche',cheap:'le prix le plus bas',rank:'en tête du classement',compare:'Comparer',book:'Réserver',order:'Commander',whatsapp:'WhatsApp',price:'Prix',choose:'Choisir les articles',directions:'Itinéraire',call:'Appeler',favorite:'Enregistrer',allow:'Autoriser Yavel à agir pour vous (vous confirmez)',confirm:'Confirmer',cancel:'Annuler',ready:'L’agent a préparé',saved:'Ajouté aux favoris',fail:'Impossible : ',open:'Ouvert',closed:'Fermé'},
ar:{steps:['فهم الطلب','البحث','الترتيب والمقارنة'],best:'أفضل اختيار',low:'الأقل تقييماً',deal:'أكبر تخفيض',offers:'العروض',why:'السبب: ',top:'الأعلى تقييماً',near:'الأقرب',cheap:'الأرخص',rank:'الأول في الترتيب',compare:'مقارنة',book:'حجز',order:'طلب',whatsapp:'واتساب',price:'السعر',choose:'اختر المنتجات',directions:'الاتجاهات',call:'اتصال',favorite:'حفظ',allow:'اسمح لـ Yavel بالتنفيذ (بعد تأكيدك)',confirm:'تأكيد',cancel:'إلغاء',ready:'جهّز الوكيل',saved:'تمت الإضافة إلى المفضلة',fail:'غير ممكن: ',open:'مفتوح',closed:'مغلق'}};
const ax=()=>A[st.lang]||A.en;
// The app's own icon sets: action icons (AI) and interface icons (ic).
function icon(n,z=18){const e=el('span','ask-ic');e.innerHTML=AI[n]||ic(n==='favorite'?'heart-outline':n,z);return e}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function chips(i){const x=tx();return [i.offers&&ax().offers,WORDS[i.category]&&i.category,i.keyword,i.openNow&&x[7],num(i.maxKm)&&`${x[8]} ${num(i.maxKm)} km`,num(i.maxPrice)&&`${x[8]} ${money(num(i.maxPrice))}`,num(i.minStars)&&`★ ${num(i.minStars)}+`,{near:x[9],price:x[10],rating:x[11]}[i.sort]].filter(Boolean)}

// Actions go through the app's agent protocol: permission first, then a proposal the person confirms.
function act_(f,action,slot){const a=ax();slot.replaceChildren();
 if(!AG.on){const b=el('button','ask-btn main',a.allow);b.type='button';b.onclick=()=>{agentSet('on',true);act_(f,action,slot)};slot.append(b);return}
 if(action==='order'&&!f.hit.length){const m=el('button','ask-btn main',a.choose);m.type='button';m.dataset.open=f.s.id;slot.append(m);return}
 const idx=(f.s.items||[]).indexOf(f.item);
 let r=agentCall('propose_action',{id:f.s.id,action,products:idx>=0?[idx]:[]},'Ask Yavel');
 const old=r.error==='duplicate'&&AG.props.find(p=>p.sid===f.s.id&&p.action===action&&p.status==='pending');if(old)r={proposal_id:old.id};
 if(r.error){slot.append(el('p','ask-note',a.fail+r.error.replace(/_/g,' ')));return}
 if(action==='favorite'){agApprove(r.proposal_id,'user');slot.append(el('p','ask-done',a.saved));return}
 const box=el('div','ask-confirm'),ok=el('button','ask-btn main',a.confirm),no=el('button','ask-btn',a.cancel);
 ok.type=no.type='button';ok.dataset.agok=no.dataset.agno=r.proposal_id;no.addEventListener('click',()=>setTimeout(()=>box.remove(),0));
 box.append(el('b','',`${a.ready}: ${a[action]} · ${f.s.n}${f.item&&(action==='book'||action==='order')?` · ${f.item[0]} ${money(f.item[1])}`:''}`),ok,no);slot.append(box)}

function item(f,n,why,badge){const a=ax(),w=el('div','ask-item'+(why?' best':''));w.style.setProperty('--n',n);
 if(why)w.append(el('span','ask-badge',badge));
 const c=el('div','');c.innerHTML=card(f,n);w.append(c);
 const facts=el('div','ask-facts');[f.item&&`${f.item[0]} · ${money(f.item[1])}`,`${f.s.d} km`,f.s.o?a.open:a.closed].filter(Boolean).forEach(v=>facts.append(el('span','',v)));w.append(facts);
 if(why)w.append(el('p','ask-why',a.why+why));
 const bar=el('div','ask-actions'),slot=el('div','');ensureP(f.s);
 const can=acList(f.s),acts=[can.includes('book')&&'book',can.includes('order')&&'order',can.includes('dir')&&'directions',can.includes('call')&&'call',can.includes('wa')&&'whatsapp','favorite'].filter(Boolean);
 acts.forEach((k,j)=>{const b=el('button','ask-btn'+(j?'':' main'),a[k]);b.type='button';b.prepend(icon({directions:'dir',whatsapp:'wa'}[k]||k));b.onclick=()=>act_(f,k,slot);bar.append(b)});
 w.append(bar,slot);w.run=k=>act_(f,k,slot);return w}

function compare(list){const a=ax(),t_=el('table','ask-table');const row=(h,fn)=>{const tr=el('tr','');tr.append(el('th','',h));list.forEach(f=>tr.append(el('td','',fn(f))));t_.append(tr)};
 row(a.compare,f=>f.s.n);row('★',f=>String(f.s.r));row('km',f=>String(f.s.d));row(a.price,f=>f.item?money(f.item[1]):'-');return t_}

const U={en:{more:'Other choices',next:'Refine',all:'All shortcuts',recent:'Recent',r:['Cheaper','Closer','Best rated','Open now','Offers'],s:{am:['Pharmacy open now','Taxi near me','Haircut under 200'],noon:['Lunch near me','Cheapest pizza','Food offers'],pm:['Dinner best rated','Hotel tonight','Taxi now']},
 h:{deals:n=>`Biggest discount: ${n}`,price:n=>`Lowest price: ${n}`,near:n=>`Closest to you: ${n}`,rank:n=>`Ranked by stars, first: ${n}`,low:n=>`Lowest rated: ${n}`,act:n=>`Ready to act with ${n}`,list:n=>`Our suggestion: ${n}`}},
fr:{more:'Autres choix',next:'Affiner',all:'Tous les raccourcis',recent:'Récents',r:['Moins cher','Plus proche','Mieux noté','Ouvert','Offres'],s:{am:['Pharmacie ouverte','Taxi proche','Coiffeur moins de 200'],noon:['Déjeuner proche','Pizza pas cher','Offres restaurant'],pm:['Dîner meilleur','Hôtel ce soir','Taxi']},
 h:{deals:n=>`La plus grosse remise : ${n}`,price:n=>`Le prix le plus bas : ${n}`,near:n=>`Le plus proche : ${n}`,rank:n=>`Classé par étoiles, en tête : ${n}`,low:n=>`Le moins bien noté : ${n}`,act:n=>`Prêt à agir avec ${n}`,list:n=>`Notre suggestion : ${n}`}},
ar:{more:'خيارات أخرى',next:'تحسين',all:'كل الاختصارات',recent:'الأخيرة',r:['أرخص','أقرب','الأعلى تقييماً','مفتوح','عروض'],s:{am:['صيدلية مفتوح','طاكسي قريب','حلاق'],noon:['مطعم قريب','بيتزا رخيص','عروض مطعم'],pm:['عشاء أحسن','فندق','طاكسي']},
 h:{deals:n=>`أكبر تخفيض: ${n}`,price:n=>`أرخص سعر: ${n}`,near:n=>`الأقرب: ${n}`,rank:n=>`الأول بالنجوم: ${n}`,low:n=>`الأقل تقييماً: ${n}`,act:n=>`جاهز مع ${n}`,list:n=>`اقتراحنا: ${n}`}}};
const ux=()=>U[st.lang]||U.en;
const REFINE=[{sort:'price'},{sort:'near'},{sort:'rating'},{openNow:true},{offers:true,sort:'offers'}];
const recent=[];
const modeOf=i=>i.action?'act':i.offers?'deals':({price:'price',near:'near',rating:'rank',worst:'low'})[i.sort]||'list';

// The rest of the answer takes the shape of the question; a tap on any line opens the service page.
function rest(mode,list){const max=Math.max(...list.map(f=>mode==='near'?f.s.d:f.item?f.item[1]:0),1),box=el('div','ask-rest m-'+mode);
 list.forEach((f,n)=>{const b=el('button','ask-row');b.type='button';b.dataset.open=f.s.id;b.style.setProperty('--n',n);
  const add=(c,v)=>b.append(el('span',c,v));
  if(mode==='deals'){add('big',f.item&&f.item[9]?`-${f.item[9]}%`:'%');add('name',f.s.n);add('sub',f.item?f.item[0]:'');if(f.item){if(f.item[8])add('old',money(f.item[8]));add('val',money(f.item[1]))}}
  else if(mode==='rank'||mode==='low'){add('big',String(n+2));add('name',f.s.n);add('val',`★ ${f.s.r}`)}
  else{add('name',f.s.n);add('val',mode==='near'?`${f.s.d} km`:mode==='price'&&f.item?money(f.item[1]):`★ ${f.s.r} · ${f.s.d} km`);
   if(mode==='price'||mode==='near'){const bar=el('i','');bar.style.width=`${Math.max(6,100*(mode==='near'?f.s.d:f.item?f.item[1]:0)/max)}%`;b.append(bar)}}
  box.append(b)});return box}

async function ask(msg,out,preset){if(msg&&!preset){const k=recent.indexOf(msg);if(k>=0)recent.splice(k,1);recent.unshift(msg);recent.length=Math.min(recent.length,3)}
 out.parentNode.classList.add('answered');const x=tx(),a=ax();const steps=el('ol','ask-steps');a.steps.forEach(v=>steps.append(el('li','',v)));out.replaceChildren(steps);
 const li=steps.children;li[0].className='now';
 let intent,offline='';
 try{if(preset)intent=preset;else{const r=await fetch('/api/agent',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({message:msg})});const d=await r.json().catch(()=>({}));if(!r.ok||!d.intent)throw new Error(`${r.status} ${d.error?.code||d.error||''}`);intent=d.intent}}catch(e){intent=localIntent(msg);offline=String(e.message).slice(0,60)}
 for(let k=1;k<3;k++){await wait(350);li[k-1].className='ok';li[k].className='now'}
 const found=findServices(intent);await wait(350);li[2].className='ok';
 const tags=el('div','ask-chips');chips(intent).forEach(c=>tags.append(el('span','tag',String(c))));
 out.append(tags,el('p','ask-note',found.length?`${found.length} ${x[4]}`:x[5]));
 if(found.length){const mode=modeOf(intent),u=ux(),why={offers:a.deal,worst:a.low,rating:a.top,near:a.near,price:found[0].item?a.cheap:null}[intent.sort]||a.rank;
  out.append(el('h3','ask-head',u.h[mode==='price'&&!found[0].item?'list':mode](found[0].s.n)));
  const top=item(found[0],0,why,intent.sort==='worst'?a.low:a.best);out.append(top);
  if(found.length>1)out.append(el('p','ask-note',u.more),rest(mode,found.slice(1)));
  if(['book','order','directions','call','whatsapp','favorite'].includes(intent.action))top.run(intent.action)}
 const u=ux(),next=el('div','ask-sugg');u.r.forEach((v,k)=>{const b=el('button','ask-pill',v);b.type='button';b.onclick=()=>ask('',out,{...intent,action:null,offers:false,sort:'best',...REFINE[k]});next.append(b)});
 out.append(el('p','ask-note',u.next),next);
 if(offline)out.append(el('p','ask-note',`${x[6]} [${offline}]`))}

// 15 doors: searches run directly on platform data; the last five open the app's own screens.
const DOORS=[['offers','pricetag-outline',{offers:true,sort:'offers'}],['now','time-outline',{openNow:true}],['near','location-outline',{sort:'near'}],['rated','trending-up-outline',{sort:'rating'}],['cheap','trending-down-outline',{sort:'price'}],['food','restaurant-outline',{category:'food'}],['transport','car-outline',{category:'transport'}],['hotel','bed-outline',{category:'hotel'}],['health','medkit-outline',{category:'health'}],['beauty','flower-outline',{category:'beauty'}],
 ['fav','heart-outline',null,'fav'],['notif','notifications-outline',null,'notif'],['cats','grid-outline',null,'cats'],['add','create-outline',null,'add'],['set','settings-outline',null,'settings']];
const DL={en:['Offers','Open now','Near me','Top rated','Cheapest','Food','Transport','Hotels','Health','Beauty','Favorites','Alerts','Categories','Add service','Settings'],
fr:['Offres','Ouverts','Près de moi','Mieux notés','Moins chers','Restos','Transport','Hôtels','Santé','Beauté','Favoris','Alertes','Catégories','Ajouter','Réglages'],
ar:['العروض','مفتوح الآن','بالقرب مني','الأعلى تقييماً','الأرخص','الأكل','النقل','الفنادق','الصحة','الجمال','المفضلة','التنبيهات','الأقسام','أضف خدمة','الإعدادات']};
function doors(out){const g=el('div','ask-doors'),names=DL[st.lang]||DL.en;
 DOORS.forEach(([id,name,intent,tab],n)=>{const b=el('button','ask-door');b.type='button';b.style.setProperty('--n',n);b.append(icon(name,22),el('small','',names[n]));
  if(tab)b.dataset.tab=tab;else b.onclick=()=>ask('',out,intent);g.append(b)});return g}

function open(){const x=tx(),host=document.getElementById('app'),box=el('div','ask-sheet'),f=el('form','ask-form'),inp=el('input',''),out=el('div','ask-out');
 box.dir=st.lang==='ar'?'rtl':'ltr';inp.placeholder=x[2];inp.maxLength=300;inp.setAttribute('aria-label',x[1]);
 const close=el('button','ask-x','×');close.type='button';close.onclick=()=>box.remove();
 f.append(inp,el('button','ask-go','→'));f.onsubmit=e=>{e.preventDefault();if(inp.value.trim())ask(inp.value.trim(),out)};
 const grid=doors(out);grid.addEventListener('click',e=>{if(e.target.closest('[data-tab]'))setTimeout(()=>box.remove(),0)});
 const u=ux(),h=new Date().getHours(),sugg=el('div','ask-sugg'),base=u.s[h<11?'am':h<16?'noon':'pm'];
 const fill=()=>{const q=inp.value.trim().toLowerCase(),all=[...new Set([...recent,...base,...Object.values(u.s).flat()])];
  sugg.replaceChildren(...(q?all.filter(v=>v.toLowerCase().includes(q)):[...new Set([...recent,...base])]).slice(0,4).map(v=>{const b=el('button','ask-pill',v);b.prepend(icon(recent.includes(v)?'time-outline':'search-outline',14));b.type='button';b.onclick=()=>{inp.value=v;ask(v,out)};return b}))};
 inp.addEventListener('input',fill);fill();
 const all=el('button','ask-all',u.all);all.type='button';all.onclick=()=>box.classList.toggle('answered');
 box.append(close,el('h2','',x[1]),f,sugg,all,grid,out);host.append(box);inp.focus();
 // A tap on a card is handled by the app (same service page, same confirmation steps); we only get out of the way.
 out.addEventListener('click',e=>{if(e.target.closest('[data-open],[data-agok]'))setTimeout(()=>box.remove(),0)})}

export function mountAsk(){const host=document.getElementById('app'),nav=document.getElementById('nav');if(!host||!nav)return;
 const b=el('button','ask-fab');b.type='button';b.onclick=open;host.append(b);
 // Write only on change: the observer watches the same tree.
 const sync=()=>{const label=tx()[0],hide=nav.classList.contains('off')||!!st.detail;if(b.textContent!==label){b.textContent=label;b.prepend(icon('search-outline',16))}if(b.hidden!==hide)b.hidden=hide};
 new MutationObserver(sync).observe(host,{attributes:true,childList:true,subtree:true});sync()}
mountAsk();
