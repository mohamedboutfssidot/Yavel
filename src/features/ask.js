// "Ask Yavel": understands a request, then answers with the platform's own cards and actions.
import {st} from '../core/market.js';
import {act} from '../core/state.js';
import {lg} from '../data/catalog.js';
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
 // Only send an item the person actually asked for or tapped.
 const idx=f.hit.length?(f.s.items||[]).indexOf(f.item):-1;
 let r=agentCall('propose_action',{id:f.s.id,action,products:idx>=0?[idx]:[]},'Ask Yavel');
 const old=r.error==='duplicate'&&AG.props.find(p=>p.sid===f.s.id&&p.action===action&&p.status==='pending');if(old)r={proposal_id:old.id};
 if(r.error==='products_required'){const m=el('button','ask-btn main',a.choose);m.type='button';m.dataset.open=f.s.id;slot.append(m);return}
 if(r.error){slot.append(el('p','ask-note',a.fail+r.error.replace(/_/g,' ')));return}
 if(action==='favorite'){agApprove(r.proposal_id,'user');slot.append(el('p','ask-done',a.saved));return}
 const box=el('div','ask-confirm'),ok=el('button','ask-btn main',a.confirm),no=el('button','ask-btn',a.cancel);
 ok.type=no.type='button';ok.dataset.agok=no.dataset.agno=r.proposal_id;no.addEventListener('click',()=>setTimeout(()=>box.remove(),0));
 box.append(el('b','',`${a.ready}: ${a[action]} · ${f.s.n}${idx>=0&&(action==='book'||action==='order')?` · ${f.item[0]} ${money(f.item[1])}`:''}`),ok,no);slot.append(box)}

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

// Conversation memory: what was searched, the results, and the service being talked about.
const ctx={intent:null,list:[],focus:null};
let box,thread,bar,inp;
const tr=v=>v.split('|')[{en:0,fr:1,ar:2}[st.lang]||0];
const TOPIC={menu:/price|menu|how much|cost|prix|combien|carte|ثمن|شحال|السعر/,hours:/hours?\b|open until|horaire|ouvert jusqu|وقت|امتى/,where:/where|distance|address|adresse|\boù\b|فين|العنوان/,reviews:/review|rating|stars|avis|تقييم|النجوم/};
const btn=(cls,text,fn,ico)=>{const b=el('button',cls,text);b.type='button';if(ico)b.prepend(icon(ico,16));if(fn)b.onclick=fn;return b};
const down=()=>thread.scrollTo({top:thread.scrollHeight,behavior:'smooth'});
const turn=(text)=>{thread.querySelector('.ask-home')?.remove();if(text)thread.append(el('p','ask-me',text));const a=el('div','ask-turn');thread.append(a);return a};

// Does the message continue the current conversation? Returns what to show, or null for a new search.
export function followUp(msg,c){const s=msg.toLowerCase(),i=localIntent(msg);
 const nth=/\b(second|2nd|deuxième)\b|الثاني|التاني/.test(s)?1:/\b(third|3rd|troisième)\b|الثالث|التالت/.test(s)?2:null;
 const named=c.list.find(f=>s.includes(f.s.n.toLowerCase()))||(nth!=null&&c.list[nth])||null,focus=named||c.focus;
 const topic=Object.keys(TOPIC).find(k=>TOPIC[k].test(s)),same=focus&&(!i.category||i.category===focus.s.c);
 if(focus&&topic&&same)return{focus,topic};
 if(focus&&i.action&&same)return{focus,action:i.action};
 if(named)return{focus,topic:'menu'};
 const refine=i.offers||i.openNow||i.sort!=='best'||i.maxPrice||i.maxKm||i.minStars;
 if(c.intent&&!i.category&&refine){const m={...c.intent,action:null};['openNow','offers','maxPrice','maxKm','minStars'].forEach(k=>{if(i[k])m[k]=i[k]});if(i.sort!=='best')m.sort=i.sort;return{intent:m}}
 return null}

function send(msg){msg=msg.trim();if(!msg)return;inp.value='';const f=followUp(msg,ctx);
 if(!f)return search(msg);
 if(f.intent)return search(msg,f.intent);
 ctx.focus=f.focus;about(msg,f.focus,f.topic,f.action)}

// Answer about the service in focus, without searching again.
function about(label,f,topic,action){const a=turn(label),s=f.s;ensureP(s);
 const head=el('div','ask-focus');head.append(el('span','ask-mark'),el('b','',s.n),el('small','',`★ ${s.r} · ${s.d} km`));head.firstChild.innerHTML=lg(22);a.append(head);
 const b=el('div','ask-block');a.append(b);
 if(action){const c=item(f,0,'');b.append(c);c.run(action)}
 else if(topic==='menu'){(s.items||[]).slice(0,8).forEach((it,n)=>{const r=el('div','ask-line');r.style.setProperty('--n',n);const slot=el('div','ask-slot'),kind=acList(s).includes('order')?'order':acList(s).includes('book')?'book':null;
   r.append(el('span','name',it[0]),el('b','',money(it[1])));if(kind)r.append(btn('ask-pill',ax()[kind],()=>{ctx.focus={...f,item:it,hit:[it]};act_(ctx.focus,kind,slot)}));b.append(r,slot)})}
 else if(topic==='hours'){b.append(el('p','ask-big',s.o?ax().open:ax().closed),btn('ask-pill',tr('Full page|Fiche complète|الصفحة الكاملة'),null,'time-outline'));b.lastChild.dataset.open=s.id}
 else if(topic==='where'){b.append(el('p','ask-big',`${s.d} km`));const slot=el('div','');b.append(btn('ask-btn main',ax().directions,()=>act_(f,'directions',slot),'location-outline'),slot)}
 else b.append(el('p','ask-big',`★ ${s.r}`),el('p','ask-note',tr('Average user rating|Note moyenne des utilisateurs|متوسط تقييم المستخدمين')));
 context();down()}

function loading(a){const l=el('div','ask-load'),o=el('div','ask-orbit');o.innerHTML=lg(34);l.append(o,el('p','ask-note',ax().steps[1]));for(let k=0;k<3;k++)l.append(el('div','ask-skel'));a.append(l);return l}

async function search(msg,preset){const a=turn(msg),x=tx(),l=loading(a);down();
 let intent=preset,offline='';
 if(!intent)try{const r=await fetch('/api/agent',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({message:msg})});const d=await r.json().catch(()=>({}));if(!r.ok||!d.intent)throw new Error(`${r.status} ${d.error?.code||d.error||''}`);intent=d.intent}catch(e){intent=localIntent(msg);offline=String(e.message).slice(0,60)}
 await wait(700);l.remove();
 const found=findServices(intent),tags=el('div','ask-chips');chips(intent).forEach(c=>tags.append(el('span','tag',String(c))));a.append(tags);
 ctx.intent=intent;ctx.list=found;ctx.focus=found[0]||null;
 if(!found.length)a.append(el('p','ask-note',x[5]));
 else{const mode=modeOf(intent),why={offers:ax().deal,worst:ax().low,rating:ax().top,near:ax().near,price:found[0].item?ax().cheap:null}[intent.sort]||ax().rank;
  a.append(el('h3','ask-head',ux().h[mode==='price'&&!found[0].item?'list':mode](found[0].s.n)));
  const top=item(found[0],0,why,intent.sort==='worst'?ax().low:ax().best);a.append(top);
  if(found.length>1){const more=rest(mode,found.slice(1));[...more.children].forEach((r,n)=>{delete r.dataset.open;r.onclick=()=>{ctx.focus=found[n+1];about(found[n+1].s.n,ctx.focus,'menu')}});a.append(el('p','ask-note',ux().more),more)}
  if(intent.action)top.run(intent.action)}
 if(offline)a.append(el('p','ask-note',`${x[6]} [${offline}]`));
 context();a.scrollIntoView({behavior:'smooth'})}

// Doors that open other doors. [label, icon, children | search | screen]
const Q=(category,keyword,extra)=>({category,keyword,sort:'best',...extra});
const DOORS=[
 ['Eat|Manger|الأكل','restaurant-outline',[['Restaurants|Restaurants|مطاعم','restaurant-outline',Q('food')],['Pizza|Pizza|بيتزا','restaurant-outline',Q('food','pizza')],['Burger|Burger|برغر','restaurant-outline',Q('food','burger')],['Salad|Salade|سلطة','flower-outline',Q('food','salad')],['Food deals|Offres repas|عروض الأكل','pricetag-outline',Q('food','',{offers:true,sort:'offers'})]]],
 ['Move|Bouger|التنقل','car-outline',[['Taxi|Taxi|طاكسي','car-outline',Q('transport')],['Travel|Voyage|سفر','airplane-outline',Q('travel')],['Near me|Près de moi|قريب','location-outline',Q(null,'',{sort:'near'})]]],
 ['Stay|Dormir|المبيت','bed-outline',[['Hotels|Hôtels|فنادق','bed-outline',Q('hotel')],['Top rated|Mieux notés|الأحسن','trending-up-outline',Q('hotel','',{sort:'rating'})],['Cheapest|Moins chers|الأرخص','trending-down-outline',Q('hotel','',{sort:'price'})]]],
 ['Care|Bien-être|العناية','flower-outline',[['Health|Santé|الصحة','medkit-outline',Q('health')],['Haircut|Coiffure|حلاقة','flower-outline',Q('beauty','haircut')],['Manicure|Manucure|أظافر','flower-outline',Q('beauty','manicure')]]],
 ['Shop|Achats|التسوق','bag-handle-outline',[['Shopping|Boutiques|متاجر','bag-handle-outline',Q('shopping')],['Home|Maison|المنزل','home-outline',Q('home')],['Leisure|Loisirs|ترفيه','film-outline',Q('fun')]]],
 ['Deals|Offres|العروض','pricetag-outline',Q(null,'',{offers:true,sort:'offers'})],
 ['Open now|Ouverts|مفتوح','time-outline',Q(null,'',{openNow:true})],
 ['My space|Mon espace|فضائي','grid-outline',[['Favorites|Favoris|المفضلة','heart-outline','fav'],['Alerts|Alertes|التنبيهات','notifications-outline','notif'],['Categories|Catégories|الأقسام','grid-outline','cats'],['Add service|Ajouter|أضف','create-outline','add'],['Settings|Réglages|الإعدادات','settings-outline','settings']]]];

function doors(list,back){const g=el('div','ask-doors');
 if(back)g.append(btn('ask-door back',tr('Back|Retour|رجوع'),()=>g.replaceWith(back()),'arrow-forward-outline'));
 list.forEach(([name,ico,to],n)=>{const b=btn('ask-door','',null);b.style.setProperty('--n',n);b.append(icon(ico,24),el('small','',tr(name)));
  if(typeof to==='string')b.dataset.tab=to;
  else b.onclick=()=>Array.isArray(to)?g.replaceWith(doors(to,()=>doors(list,back))):search(tr(name),to);
  if(Array.isArray(to))b.classList.add('more');g.append(b)});return g}

const block=(title,node)=>{const b=el('section','ask-section');b.append(el('h4','',title),node);return b};
function home(){const h=el('div','ask-home'),all=act(),hero=el('div','ask-hero'),mark=el('div','ask-orbit');mark.innerHTML=lg(46);
 hero.append(mark,el('h2','',tx()[1]),el('p','',tr('Ask, compare, then act. I remember what we are talking about.|Demandez, comparez, agissez. Je garde le fil.|اسأل، قارن، ثم نفّذ. أتذكر حديثنا.')));
 const stats=el('div','ask-stats');[[all.length,'services|services|خدمة'],[all.filter(s=>s.o).length,'open now|ouverts|مفتوح'],[all.filter(hasOffer).length,'offers|offres|عرض']].forEach(([v,n])=>{const d=el('div','');d.append(el('b','',String(v)),el('small','',tr(n)));stats.append(d)});
 const mq=el('div','ask-marquee'),track=el('div',''),words=Object.values(ux().s).flat();[...words,...words].forEach(w=>track.append(btn('ask-pill',w,()=>send(w),'search-outline')));mq.append(track);
 const strip=(list,label)=>{const r=el('div','ask-strip');list.forEach(s=>{const f={s,hit:[],item:null};const b=btn('ask-mini','',()=>{ctx.focus=f;ctx.list=[f];about(s.n,f,'menu')});b.append(el('b','',label(s)),el('span','',s.n),el('small','',`${s.d} km`));r.append(b)});return r};
 h.append(hero,stats,mq,block(tr('Explore|Explorer|استكشف'),doors(DOORS)),
  block(tr('Deals today|Offres du jour|عروض اليوم'),strip(all.filter(hasOffer).sort((p,q)=>offerPct(q)-offerPct(p)).slice(0,8),s=>`-${offerPct(s)}%`)),
  block(tr('Top rated|Les mieux notés|الأعلى تقييماً'),strip([...all].sort((p,q)=>q.r-p.r).slice(0,8),s=>`★ ${s.r}`)));return h}

// Next doors, chosen from where the conversation is.
function context(){const f=ctx.focus;bar.replaceChildren(btn('ask-pill',tr('Explore|Explorer|استكشف'),()=>{const a=turn();a.append(doors(DOORS));down()},'grid-outline'));
 if(!f)return;const can=acList(f.s),say=(name,fn,ico)=>bar.append(btn('ask-pill',tr(name),()=>fn(tr(name)),ico));
 say('Menu & prices|Menu et prix|الأثمنة',n=>about(n,f,'menu'),'pricetag-outline');
 if(can.includes('book'))say('Book|Réserver|حجز',n=>about(n,f,null,'book'),'time-outline');
 say('Where|Où|فين',n=>about(n,f,'where'),'location-outline');say('Hours|Horaires|الوقت',n=>about(n,f,'hours'),'time-outline');say('Reviews|Avis|التقييمات',n=>about(n,f,'reviews'),'trending-up-outline');
 if(ctx.intent){say('Cheaper|Moins cher|أرخص',n=>search(n,{...ctx.intent,action:null,offers:false,sort:'price'}),'trending-down-outline');say('Closer|Plus proche|أقرب',n=>search(n,{...ctx.intent,action:null,offers:false,sort:'near'}),'location-outline')}}

function build(){box=el('div','ask-sheet');box.dir=st.lang==='ar'?'rtl':'ltr';
 const top=el('header','ask-top'),mark=el('span','ask-mark'),title=el('div','ask-title');mark.innerHTML=lg(28);title.append(el('b','',tx()[0]),el('small','',tr('Online on this platform|Connecté à la plateforme|متصل بالمنصة')));
 top.append(mark,title,btn('ask-pill',tr('New|Nouveau|جديد'),()=>{ctx.intent=ctx.focus=null;ctx.list=[];thread.replaceChildren(home());bar.replaceChildren()},'create-outline'),btn('ask-x','×',()=>box.remove()));
 thread=el('div','ask-thread');thread.append(home());bar=el('div','ask-context');
 const f=el('form','ask-form');inp=el('input','');inp.maxLength=300;inp.placeholder=tx()[2];inp.setAttribute('aria-label',tx()[1]);const go=el('button','ask-go');go.append(icon('arrow-forward-outline',20));go.setAttribute('aria-label',tx()[0]);
 f.append(inp,go);f.onsubmit=e=>{e.preventDefault();send(inp.value)};
 const foot=el('footer','ask-foot');foot.append(bar,f);box.append(top,thread,foot);
 // Opening a service, a screen or a confirmed action leaves the chat; the conversation is kept for next time.
 box.addEventListener('click',e=>{if(e.target.closest('[data-open],[data-agok],[data-tab]'))setTimeout(()=>box.remove(),0)})}

function open(){if(!box||box.dir!==(st.lang==='ar'?'rtl':'ltr'))build();document.getElementById('app').append(box)}

export function mountAsk(){const host=document.getElementById('app'),nav=document.getElementById('nav');if(!host||!nav)return;
 const b=el('button','ask-fab');b.type='button';b.onclick=open;host.append(b);
 // Write only on change: the observer watches the same tree.
 const sync=()=>{const label=tx()[0],hide=nav.classList.contains('off')||!!st.detail;if(b.textContent!==label){b.textContent=label;b.prepend(icon('search-outline',16))}if(b.hidden!==hide)b.hidden=hide};
 new MutationObserver(sync).observe(host,{attributes:true,childList:true,subtree:true});sync()}
mountAsk();
