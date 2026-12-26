// Landing sections: real screenshots of the app and what is new in it.
import {st} from '../core/market.js';
import {ic} from '../core/icons.js';

const tr=v=>v.split('|')[{en:0,fr:1,ar:2}[st.lang]||0];
const shot=(n,cap,rv)=>`<figure class="lshot ${rv}"><div class="lphone"><img src="/landing/${n}.webp" alt="${cap}" width="390" height="844" loading="lazy"></div><figcaption>${cap}</figcaption></figure>`;
const head=(eb,title,sub,rv)=>`<span class="lx-eb ${rv}">${tr(eb)}</span><h2 class="lh2 ${rv}">${tr(title)}</h2><p class="llead ${rv}">${tr(sub)}</p>`;
const card=(icon,title,text,tag,rv)=>`<div class="lnew ${rv}"><span class="lic">${ic(icon,22)}</span>${tag?`<em>${tr(tag)}</em>`:''}<h3>${tr(title)}</h3><p>${tr(text)}</p></div>`;

export function newSections(rv,signedIn){const go=signedIn?'data-lapp':'data-ldemo';
 const steps=[['Ask|Demander|اسأل','Write one sentence: “haircut near me”.|Une phrase suffit : « coiffeur près de moi ».|جملة واحدة تكفي.'],['Follow up|Enchaîner|تابع','Then ask for prices, hours or reviews. It keeps the thread.|Puis les prix, les horaires, les avis. Il garde le fil.|ثم الأثمنة والأوقات والتقييمات.'],['Act|Agir|نفّذ','Book, order or call. You confirm first.|Réservez, commandez, appelez. Vous confirmez.|احجز أو اطلب أو اتصل بعد تأكيدك.']];
 return `<section class="lsec lask" id="sec-ask"><div class="lw"><div class="lask-grid"><div>${head('New|Nouveau|جديد','Ask Yavel, your assistant|Ask Yavel, votre assistant|اسأل Yavel','It answers with services, prices and actions from the platform, not with long text.|Il répond avec les services, prix et actions de la plateforme, pas avec de longs textes.|يجيب بخدمات المنصة وأسعارها وإجراءاتها.',rv)}
 <ol class="lask-steps">${steps.map(([a,b],i)=>`<li class="${rv}"><b>${i+1}</b><div><strong>${tr(a)}</strong><span>${tr(b)}</span></div></li>`).join('')}</ol><button class="lbtn big ${rv}" ${go}>${tr('Try the prototype|Essayer le prototype|جرّب النموذج')}</button></div>
 <div class="lask-shots">${shot('ask',tr('Start: shortcuts and deals|Accueil : raccourcis et offres|البداية'),rv)}${shot('answer',tr('An answer with actions|Une réponse avec actions|جواب مع إجراءات'),rv)}</div></div></div></section>
 <section class="lsec lalt" id="sec-pages"><div class="lw">${head('Screens|Écrans|الشاشات','See the product|Voir le produit|شاهد المنتج','Real screenshots of the prototype, with sample data.|Vraies captures du prototype, données d’exemple.|لقطات حقيقية ببيانات تجريبية.',rv)}
 <figure class="ldesk ${rv}"><div class="lbar"><i></i><i></i><i></i></div><img src="/landing/desktop.webp" alt="${tr('Home on a computer|Accueil sur ordinateur|الرئيسية على الحاسوب')}" width="1280" height="800" loading="lazy"><figcaption>${tr('Home on a computer|Accueil sur ordinateur|الرئيسية على الحاسوب')}</figcaption></figure>
 <div class="lshots">${shot('categories',tr('Categories|Catégories|الأقسام'),rv)}${shot('service',tr('Service page and prices|Fiche et prix|صفحة الخدمة والأسعار'),rv)}${shot('booking',tr('Booking in steps|Réservation par étapes|الحجز بخطوات'),rv)}${shot('ask',tr('Assistant|Assistant|المساعد'),rv)}</div></div></section>
 <section class="lsec" id="sec-new"><div class="lw">${head('What’s new|Nouveautés|الجديد','New and improved|Nouveau et amélioré|جديد ومحسّن','What changed in the latest version.|Ce qui a changé dans la dernière version.|ما تغيّر في آخر نسخة.',rv)}<div class="lnew-grid">
 ${card('search-outline','Conversation memory|Mémoire de conversation|ذاكرة المحادثة','Restaurant, then prices, then booking.|Restaurant, puis prix, puis réservation.|مطعم ثم الثمن ثم الحجز.','New|Nouveau|جديد',rv)}
 ${card('grid-outline','Shortcut doors|Portes d’accès|اختصارات','Eat, move, stay, care: each opens more choices.|Manger, bouger, dormir : chacune ouvre d’autres choix.|كل اختصار يفتح خيارات أخرى.','New|Nouveau|جديد',rv)}
 ${card('pricetag-outline','Deals finder|Recherche d’offres|البحث عن العروض','Discounts first, old price crossed out.|Les remises d’abord, ancien prix barré.|التخفيضات أولاً.','New|Nouveau|جديد',rv)}
 ${card('location-outline','Directions card|Carte d’itinéraire|بطاقة الاتجاهات','Cleaner map card and a full-width button.|Carte plus claire et bouton pleine largeur.|بطاقة أوضح وزر أكبر.','Improved|Amélioré|محسّن',rv)}
 ${card('time-outline','Guided intro on phones|Intro guidée sur mobile|مقدمة على الهاتف','Three animated demo pages before you start.|Trois pages de démo animées avant de commencer.|ثلاث صفحات توضيحية.','Improved|Amélioré|محسّن',rv)}
 ${card('shield-checkmark-outline','You stay in control|Vous gardez la main|أنت المتحكم','No action without your confirmation, and no payment.|Aucune action sans confirmation, aucun paiement.|لا إجراء دون تأكيدك ولا أداء.','',rv)}
 </div></div></section>`}
