// features/onboarding.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {t, tt} from '../core/i18n.js';
import {st, MK} from '../core/market.js';
import {OB, lg} from '../data/catalog.js';

export function splash(){return `<div class="ctr" style="align-items:center;text-align:center">${lg(110,1)}<h1 class="fadeup" style="font-size:42px">yavel</h1><p class="m fadeup">${t('splash')}</p></div>`}

export function langScreen(){const O=[['en','English'],['fr','Français'],['ar','العربية']];return `<div class="ctr" style="align-items:center;text-align:center">${lg(72)}<h1>${t('lang_t')}</h1><div style="width:100%;display:flex;flex-direction:column;gap:10px;margin-top:6px">${O.map(o=>`<button class="opt ${st.lang===o[0]?'on':''}" data-lang="${o[0]}">${o[1]}</button>`).join('')}</div><button class="btn" data-go="onb">${t('cont')}</button></div>`}

export function onb(){const o=OB[st.ob];return `<div class="row"><span class="m">${tt(o[0])}</span><button class="m" data-go="login">${t('skip')}</button></div><div class="ctr"><h1>${tt(o[1])}</h1><p>${tt(o[2])}</p></div><div class="row"><div class="dots">${OB.map((_,i)=>`<i class="${i===st.ob?'on':''}"></i>`).join('')}</div><button class="btn" style="width:auto;padding:12px 24px" data-next>${st.ob<2?t('next'):t('start')}</button></div>`}

export function login(){const l=st.mode==='login';return `<div class="ctr" style="align-items:center;text-align:center">${lg(64)}<h1>${l?t('wb'):t('ca')}</h1><p class="m" style="max-width:300px">${l?t('wb_s'):t('ca_s')}</p><div style="width:100%;text-align:start"><label class="m">${t('email')}</label><input class="in" value="${MK.demoEmail}" dir="ltr"></div><div style="width:100%;text-align:start"><label class="m">${t('pwd')}</label><input class="in" type="password" value="demo1234" dir="ltr"></div><button class="btn" data-go="loc">${l?t('signin'):t('signup')}</button><div class="row" style="width:100%"><button class="btn2" style="margin:0" data-go="loc">Google</button><button class="btn2" style="margin:0" data-go="loc">Apple</button></div><button class="m" data-mode>${l?t('to_reg'):t('to_log')}</button></div>`}
