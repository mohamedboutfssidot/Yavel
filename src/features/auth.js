// features/auth.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {esc} from '../core/dom.js';
import {XT, t} from '../core/i18n.js';
import {ic} from '../core/icons.js';
import {st} from '../core/market.js';
import {LSget, LSset} from '../core/state.js';
import {lg} from '../data/catalog.js';

export const USERS=()=>{try{return JSON.parse(LSget('yavel-users')||'{}')}catch(e){return{}}};

export const hpw=s=>{let h=5381;for(const c of 'yavel|'+s)h=((h<<5)+h+c.charCodeAt(0))>>>0;return h.toString(36)};

export const sess=()=>LSget('yavel-session')||'';

export const MAILRE=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function pwScore(p){if(!p)return 0;const n=(p.length>=8)+(p.length>=12)+(/\d/.test(p)&&/[A-Za-z]/.test(p))+(/[^A-Za-z0-9]/.test(p)||(/[a-z]/.test(p)&&/[A-Z]/.test(p)));return n<=2?1:n===3?2:3}

export function authPage(){const a=st.auth,E=a.err,reg=a.mode==='reg',er=k=>E[k]?`<div class="aer">${E[k]}</div>`:'',sc=pwScore(a.pwd);
 return `<div class="aus"><aside class="aside"><span class="lbrand">${lg(40)}<b>yavel</b></span><h2>${t('au_side_t')}</h2><p>${t('au_side_s')}</p><ul>${[['search-outline','lp_k1t'],['heart-outline','lp_f3t'],['shield-checkmark-outline','lp_f6t']].map(x=>`<li>${ic(x[0],20)}${t(x[1])}</li>`).join('')}</ul></aside>
 <main class="acard"><button class="llink" data-lback>${ic('chevron-forward-outline',14,'chev flip')}${t('au_back')}</button><h1>${reg?t('ca'):t('wb')}</h1><p class="m">${reg?t('ca_s'):t('wb_s')}</p>
 <div class="seg" style="margin:16px 0"><button class="${reg?'':'on'}" data-amode="login">${t('signin')}</button><button class="${reg?'on':''}" data-amode="reg">${t('lp_create')}</button></div>
 ${reg?`<div class="afl"><label class="m" for="au_name">${t('p_name')}</label><input class="in" id="au_name" value="${esc(a.name)}" autocomplete="name">${er('name')}</div><div class="afl"><label class="m">${XT('ty_l')}</label><div class="seg" style="margin-top:6px">${[['personal','ty_p'],['pro','ty_b']].map(x=>`<button class="${(a.ty||'personal')===x[0]?'on':''}" data-aty="${x[0]}">${XT(x[1])}</button>`).join('')}</div><p class="m" style="margin-top:6px">${XT((a.ty||'personal')==='pro'?'ty_bs':'ty_ps')}</p></div>`:''}
 <div class="afl"><label class="m" for="au_email">${t('email')}</label><input class="in" id="au_email" type="email" value="${esc(a.email)}" dir="ltr" autocomplete="email">${er('email')}</div>
 <div class="afl"><div class="row"><label class="m" for="au_pwd">${t('pwd')}</label><button class="llink sm" data-ashow>${a.show?t('au_hide'):t('au_show')}</button></div><input class="in" id="au_pwd" type="${a.show?'text':'password'}" value="${esc(a.pwd)}" dir="ltr" autocomplete="${reg?'new-password':'current-password'}">${er('pwd')}<p class="m" style="margin-top:6px">⚠ ${XT('pw_warn')}</p>
 ${reg?`<div class="astr"><div class="bar2"><i id="au_bar" style="width:${[0,33,66,100][sc]}%"></i></div><span class="m" id="au_lbl">${t('au_str')}: ${[ '-',t('au_w'),t('au_f'),t('au_s')][sc]}. ${t('au_hint')}</span></div>`:`<button class="llink sm" data-aforgot style="margin-top:6px">${t('au_forgot')}</button>`}</div>
 ${a.msg?`<p class="m" style="color:var(--t1)">${esc(a.msg)}</p>`:''}
 <button class="btn" data-asubmit>${reg?t('signup'):t('signin')}</button><div class="aor"><span>${t('au_or')}</span></div>
 <div class="row" style="gap:8px"><button class="btn2" data-asocial style="margin:0">${t('au_google')}</button><button class="btn2" data-asocial style="margin:0">${t('au_apple')}</button></div><button class="btn2" data-asocial>${t('au_guest')}</button></main></div>`}

export function authSubmit(){const a=st.auth,E={},em=a.email.trim().toLowerCase(),us=USERS();
 if(a.mode==='reg'){if(a.name.trim().length<2)E.name=t('au_e_name');if(!MAILRE.test(em))E.email=t('err_mail');else if(us[em])E.email=t('au_e_exists');if(a.pwd.length<8||!/\d/.test(a.pwd))E.pwd=t('au_e_pwd')}
 else{if(!MAILRE.test(em))E.email=t('err_mail');if(!a.pwd)E.pwd=t('au_e_pw0');else if(!E.email&&!(us[em]&&us[em].h===hpw(a.pwd)))E.pwd=t('au_e_bad')}
 a.err=E;a.msg='';if(Object.keys(E).length)return;
 if(a.mode==='reg'){us[em]={n:a.name.trim(),h:hpw(a.pwd),ty:a.ty==='pro'?'pro':'personal'};LSset('yavel-users',JSON.stringify(us));st.user.name=a.name.trim();st.user.type=us[em].ty}else{st.user.name=us[em].n;st.user.type=us[em].ty||'pro'}
 st.user.email=em;st.user.user=em.split('@')[0];LSset('yavel-session',em);enterAfterAuth()}

export function enterAfterAuth(){st.auth.pwd='';if(LSget('yavel-onb')==='1'){st.scr='app';st.tab='home'}else{st.scr='loc';st.locState='ask'}}
