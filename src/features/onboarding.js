// features/onboarding.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {AI, CATI, CHEV, SRCH, ic2} from '../core/icons.js';
import {t, tt} from '../core/i18n.js';
import {st, MK} from '../core/market.js';
import {OB, lg} from '../data/catalog.js';
import {D3} from '../core/d3.js';


export function splash(){return `<div class="ctr" style="align-items:center;text-align:center">${lg(110,1)}<h1 class="fadeup" style="font-size:42px">yavel</h1><p class="m fadeup">${t('splash')}</p></div>`}

export function langScreen(){const O=[['en','English'],['fr','Français'],['ar','العربية']];return `<div class="ctr" style="align-items:center;text-align:center">${lg(72)}<h1>${t('lang_t')}</h1><div style="width:100%;display:flex;flex-direction:column;gap:10px;margin-top:6px">${O.map(o=>`<button class="opt ${st.lang===o[0]?'on':''}" data-lang="${o[0]}">${o[1]}</button>`).join('')}</div><button class="btn" data-go="onb">${t('cont')}</button></div>`}

// Illustrations of the three intro pages: built from the design tokens, so they follow light / dark and RTL.
const sk=w=>`<span class="sk" style="width:${w}%"></span>`;
const demo=rows=>`<div class="ob-art ob-demo" aria-hidden="true">${rows.map(([k,a,b,c],i)=>`<div class="it od-${k}" style="--i:${i*2}">${k==='me'||k==='ok'?a:k==='dots'?'<i></i><i></i><i></i>':k==='acts'?['book','dir','call'].map(n=>`<span>${AI[n]}</span>`).join(''):`<span class="th">${ic2(CATI[a],24)}</span><div><b>${b}</b><small>${c}</small></div>`}</div>`).join('')}</div>`;
const OB_ART=[
  () => `<div class="ob-art" aria-hidden="true"><div class="ob-search it" style="--i:0">${SRCH}${sk(58)}<i class="caret"></i></div><div class="ob-grid">${['food','hotel','health','transport','shopping','beauty'].map((c,i)=>`<span class="ob-tile it" style="--i:${i+1}"><span class="ob-fl" style="--i:${i}">${ic2(CATI[c],26)}</span></span>`).join('')}</div></div>`,
  () => `<div class="ob-art" aria-hidden="true">${[['4.9','0.4',92,70],['4.7','0.9',78,52],['4.5','1.6',64,60]].map((r,i)=>`<div class="ob-rank it${i?'':' top'}" style="--i:${i}"><b class="rk">${i+1}</b><div class="ob-ln">${sk(r[3])}<span class="bar"><i style="--w:${r[2]}%"></i></span></div><div class="mt"><span class="rt">${r[0]} \u2605</span><span class="ds">${r[1]} ${t('km')}</span></div></div>`).join('')}</div>`,
  () => `<div class="ob-art" aria-hidden="true"><div class="ob-svc it" style="--i:0"><span class="th">${ic2(CATI.shopping,26)}</span><div class="ob-ln">${sk(64)}${sk(40)}</div><span class="ob-ok">${ic2('check-circle',22)}</span></div><div class="ob-cta it" style="--i:1"><span class="pill"><i class="ring"></i>${sk(34)}</span></div></div>`,
  () => demo([['me',tt(D3('Haircut under 200','Coupe à moins de 200','حلاقة أقل من 200'))],['dots'],['card','beauty','Salon Lalla','★ 4.8 · 158 MAD']]),
  () => demo([['me',tt(D3('A restaurant','Un restaurant','مطعم'))],['card','food','Bistro Safran','★ 4.7'],['me',tt(D3('Prices?','Les prix ?','الأثمنة؟'))],['me',tt(D3('Book','Réserver','احجز'))]]),
  () => demo([['card','food','Bistro Safran',tt(D3('Table for 2 · 20:00','Table pour 2 · 20:00','طاولة لشخصين · 20:00'))],['acts'],['ok',tt(D3('Confirm','Confirmer','تأكيد'))]])
];

export function onb(){const o=OB[st.ob],last=st.ob===OB.length-1;return `<div class="ob"><div class="ob-top"><span class="m">${tt(o[0])} \u00b7 ${st.ob+1}/${OB.length}</span><button class="m" data-go="login">${t('skip')}</button></div><div class="ob-slide">${OB_ART[st.ob]()}<div class="ob-copy"><h1 class="ob-title">${tt(o[1])}</h1><p class="ob-text">${tt(o[2])}</p></div></div><div class="ob-foot"><div class="ob-dots" role="tablist" aria-label="${tt(o[0])}">${OB.map((_,i)=>`<button class="ob-dot${i===st.ob?' on':''}" role="tab" aria-selected="${i===st.ob}" aria-label="${i+1}/${OB.length}" data-obgo="${i}"><i></i></button>`).join('')}</div><button class="btn ob-next" data-next>${last?t('start'):t('next')}${CHEV}</button></div></div>`}

export function login(){const l=st.mode==='login';return `<div class="ctr" style="align-items:center;text-align:center">${lg(64)}<h1>${l?t('wb'):t('ca')}</h1><p class="m" style="max-width:300px">${l?t('wb_s'):t('ca_s')}</p><div style="width:100%;text-align:start"><label class="m">${t('email')}</label><input class="in" value="${MK.demoEmail}" dir="ltr"></div><div style="width:100%;text-align:start"><label class="m">${t('pwd')}</label><input class="in" type="password" value="demo1234" dir="ltr"></div><button class="btn" data-go="loc">${l?t('signin'):t('signup')}</button><div class="row" style="width:100%"><button class="btn2" style="margin:0" data-go="loc">Google</button><button class="btn2" style="margin:0" data-go="loc">Apple</button></div><button class="m" data-mode>${l?t('to_reg'):t('to_log')}</button></div>`}

// Swipe and arrow keys move through the intro pages. They click the page dots, so state and rendering stay in one place.
let swx=0,swy=0,swOn=false;
const obStep=dir=>{if(st.scr!=='onb')return;const to=st.ob+dir*(st.lang==='ar'?-1:1);if(to<0||to>=OB.length)return;const b=document.querySelector(`[data-obgo="${to}"]`);if(b)b.click()};
document.addEventListener('touchstart',e=>{if(st.scr!=='onb'||!e.touches||!e.touches[0])return;swx=e.touches[0].clientX;swy=e.touches[0].clientY;swOn=true},{passive:true});
document.addEventListener('touchend',e=>{if(!swOn)return;swOn=false;const p=e.changedTouches&&e.changedTouches[0];if(!p)return;const dx=p.clientX-swx,dy=p.clientY-swy;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5)obStep(dx<0?1:-1)},{passive:true});
document.addEventListener('keydown',e=>{if(st.scr!=='onb')return;if(e.key==='ArrowRight')obStep(1);else if(e.key==='ArrowLeft')obStep(-1)});
