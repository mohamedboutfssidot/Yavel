// Landing sections: the assistant, shown with real screenshots.
import {st} from '../core/market.js';
import {ic} from '../core/icons.js';

const tr=v=>v.split('|')[{en:0,fr:1,ar:2}[st.lang]||0];
const shot=(n,cap,rv)=>`<figure class="lshot ${rv}"><div class="lphone"><img src="/landing/${n}.webp" alt="${cap}" width="390" height="844" loading="lazy"></div><figcaption>${cap}</figcaption></figure>`;
const head=(eb,title,sub,rv)=>`<span class="lx-eb ${rv}">${tr(eb)}</span><h2 class="lh2 ${rv}">${tr(title)}</h2><p class="llead ${rv}">${tr(sub)}</p>`;

export function newSections(rv,signedIn){const go=signedIn?'data-lapp':'data-ldemo';
 const steps=[['Ask|Demander|اسأل','Write one sentence: “haircut near me”.|Une phrase suffit : « coiffeur près de moi ».|جملة واحدة تكفي.'],['Follow up|Enchaîner|تابع','Then ask for prices, hours or reviews. It keeps the thread.|Puis les prix, les horaires, les avis. Il garde le fil.|ثم الأثمنة والأوقات والتقييمات.'],['Act|Agir|نفّذ','Book, order or call. You confirm first.|Réservez, commandez, appelez. Vous confirmez.|احجز أو اطلب أو اتصل بعد تأكيدك.']];
 return `<section class="lsec lask" id="sec-ask"><div class="lw"><div class="lask-grid"><div>${head('New|Nouveau|جديد','Ask Yavel, your assistant|Ask Yavel, votre assistant|اسأل Yavel','It answers with services, prices and actions from the platform, not with long text.|Il répond avec les services, prix et actions de la plateforme, pas avec de longs textes.|يجيب بخدمات المنصة وأسعارها وإجراءاتها.',rv)}
 <ol class="lask-steps">${steps.map(([a,b],i)=>`<li class="${rv}"><b>${i+1}</b><div><strong>${tr(a)}</strong><span>${tr(b)}</span></div></li>`).join('')}</ol><button class="lbtn big ${rv}" ${go}>${tr('Try the prototype|Essayer le prototype|جرّب النموذج')}</button></div>
 <div class="lask-shots">${shot('ask',tr('Start: shortcuts and deals|Accueil : raccourcis et offres|البداية'),rv)}${shot('answer',tr('An answer with actions|Une réponse avec actions|جواب مع إجراءات'),rv)}</div></div></div></section>`}

export const askLabel=()=>tr('Assistant|Assistant|المساعد');
export const askPill=()=>`<button class="lask-pill" data-lgo="ask">${ic('search-outline',15)}<b>${tr('New|Nouveau|جديد')}</b><span>${tr('Ask Yavel in one sentence|Demandez à Yavel en une phrase|اسأل Yavel بجملة')}</span>${ic('arrow-forward-outline',15,'flip')}</button>`;
export const askFaq=()=>`<details><summary>${tr('What can Ask Yavel do?|Que peut faire Ask Yavel ?|ماذا يفعل Ask Yavel؟')}${ic('chevron-down-outline',18)}</summary><p>${tr('It finds services, shows prices and hours, and prepares a booking, an order, a call or directions. You confirm every action. It is a prototype and takes no payment.|Il trouve des services, montre prix et horaires, et prépare une réservation, une commande, un appel ou un itinéraire. Vous confirmez chaque action. C’est un prototype sans paiement.|يجد الخدمات ويعرض الأثمنة والأوقات ويجهز حجزاً أو طلباً أو اتصالاً أو اتجاهات. أنت تؤكد كل إجراء. نموذج أولي دون أداء.')}</p></details>`;
