// features/settings.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {WEB, WEBEN} from '../core/config.js';
import {esc, fmtT} from '../core/dom.js';
import {XT, t, tt} from '../core/i18n.js';
import {CHEV, LN} from '../core/icons.js';
import {S, st, MK} from '../core/market.js';
import {act, cn, isPro, sv} from '../core/state.js';
import {DAYS} from '../data/catalog.js';
import {psSummary} from './analytics.js';
import {card} from './cards.js';
import {acctBlock} from './partner.js';
import {favList} from './ranking.js';
import {isDesk} from './router.js';

export const ini=n=>n.replace(/[^A-Za-zÀ-ÿ ]/g,'').split(' ').filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase()||'U';

export const swRow=(k,l,sb)=>`<div class="li"><span>${t(l)}${sb?`<br><span class="m">${t(sb)}</span>`:''}</span><button class="sw ${st.sw[k]?'on':''}" data-sw="${k}" role="switch" aria-checked="${st.sw[k]?'true':'false'}" aria-label="${t(l)}"><i></i></button></div>`;

export const subp=(title,body)=>`<button class="m" data-sp="" style="padding:4px 0">${t('back')}</button><h1>${title}</h1>${body}`;

export const fl=(id,label,val,ex='')=>`<div style="margin-top:14px"><label class="m">${label}</label><input class="in" id="${id}" value="${esc(val)}" autocomplete="off" ${ex}></div>`;

export const note=(on,txt,bad)=>on?`<p class="m" style="margin-top:10px;color:${bad?'var(--ac)':'var(--t1)'}">${txt}</p>`:'';

export const SG=()=>[['g_account',[['data-sp="profile"','r1',()=>t('r1b')],['data-sp="security"','sec',()=>t('sec_v')],['data-sp="privacy"','priv',()=>t('priv_v')]]],['g_activity',[['data-sp="activity"','usage',()=>t('usage_v')],['data-sp="notifs"','notif_set',()=>'']]],...(isPro()?[['g_partner',[['data-tab="studio"','g_studio',()=>psSummary()],['data-newadd','pt_cta',()=>'']]]]:[]),['g_pref',[['data-sp="prefs"','pref_row',()=>t(st.theme)+(WEBEN?'':', '+LN[st.lang])],...(st.studio.on?[['data-tab="demo"','demo_tools',()=>S.length+' '+t('services')]]:[])]],['g_support',[['data-sp="help"','help',()=>'']]]];

export function setlist(){const q=st.sq.trim().toLowerCase(),o=SG().map(g=>{const rows=g[1].filter(r=>!q||(t(r[1])+' '+r[2]()).toLowerCase().includes(q));return rows.length?`<h3 style="margin:20px 0 0;font-size:13px;color:var(--t3);font-weight:500">${t(g[0])}</h3>${rows.map(r=>`<button class="li${('data-sp="'+(st.sp||(isDesk()?'profile':'~'))+'"')===r[0]?' sel':''}" ${r[0]}><span>${t(r[1])}</span><span class="m" style="display:flex;align-items:center;gap:6px">${r[2]()}${CHEV}</span></button>`).join('')}`:''}).join('');return o||`<div class="empty" style="margin-top:14px">${t('no_match')}</div>`}

export const wk=()=>[32,41,28,55,47,63,38].map((v,i)=>i===6?v+st.opens*2:v);

export function barsSvg(vals){const mx=Math.max(...vals),days=tt(DAYS);return `<svg viewBox="0 0 300 96" width="100%" dir="ltr" role="img">${vals.map((v,i)=>{const h=Math.max(4,Math.round(v/mx*58));return `<rect x="${9+i*43}" y="${72-h}" width="30" height="${h}" fill="${i===6?'var(--ac)':'var(--t1)'}" opacity="${i===6?1:.85}"/><text x="${24+i*43}" y="${68-h}" text-anchor="middle" style="fill:var(--t2);font-size:10px">${v}</text><text x="${24+i*43}" y="90" text-anchor="middle" style="fill:var(--t3);font-size:11px">${days[i]}</text>`}).join('')}</svg>`}

export function settings(){const P=st.sp;if(isDesk())return `<div class="sgrid"><div class="sgl">${settingsOne(null)}</div><div class="sgr">${settingsOne(P||'profile')}</div></div>`;return settingsOne(P)}

export function settingsOne(P){
 const U=st.user,tot=wk().reduce((a,b)=>a+b,0);
 if(P==='profile')return subp(t('r1'),`<div class="row" style="justify-content:flex-start;gap:14px;margin:12px 0 0"><span class="av" style="width:64px;height:64px;font-size:22px">${ini(U.name)}</span><div class="m">${t('r1b')}</div></div>${acctBlock()}${fl('u_name',t('p_name'),U.name)}${fl('u_user',t('p_user'),U.user,'dir="ltr"')}${fl('u_email',t('email'),U.email,'dir="ltr"')}${fl('u_phone',t('p_phone'),U.phone,'dir="ltr"')}${fl('u_city',t('p_city'),U.city)}<button class="btn" data-saveprof style="margin-top:18px">${t('save')}</button>${note(st.ok.profile,t('saved'))}`);
 if(P==='security'){const D={this:[t('this_dev'),MK.devHere,t('now')],ios:['iPhone 14',MK.devOther,t('ago2d')]};
  return subp(t('sec'),`<h3>${t('sec_pwd')}</h3>${fl('pw_cur',t('cur_pwd'),st.pw.cur,'type="password" dir="ltr"')}${fl('pw_new',t('new_pwd'),st.pw.new,'type="password" dir="ltr"')}${fl('pw_conf',t('conf_pwd'),st.pw.conf,'type="password" dir="ltr"')}<button class="btn" data-savepw style="margin-top:14px">${t('save')}</button>${note(st.ok.pwd===1,t('pwd_ok'))}${note(st.ok.pwd===-1,t('err_pwd'),1)}<h3>${t('twofa')}</h3>${swRow('twofa','twofa','twofa_s')}<h3>${t('devices')}</h3>${st.dev.map(k=>`<div class="li"><span>${D[k][0]}<br><span class="m">${D[k][1]}</span></span><span class="m">${D[k][2]}</span></div>`).join('')}${st.dev.length>1?`<button class="btn2" data-outothers>${t('out_others')}</button>`:''}`)}
 if(P==='privacy')return subp(t('priv'),`${swRow('rec','pv_rec','pv_rec_s')}${swRow('loc','pv_loc','pv_loc_s')}${swRow('act','pv_act','pv_act_s')}<button class="btn2" data-dl>${t('dl_data')}</button>${note(st.ok.dl,t('dl_ok'))}`);
 if(P==='notifs')return subp(t('notif_set'),`${swRow('n_offers','n_offers')}${swRow('n_remind','n_remind')}${swRow('n_activity','n_activity')}${swRow('n_email','n_email')}`);
 if(P==='prefs')return subp(t('pref_row'),`<h3>${t('appearance')}</h3><div class="chips" style="padding-top:0">${['light','dark'].map(o=>`<button class="chip ${st.theme===o?'on':''}" data-theme="${o}">${t(o)}</button>`).join('')}</div>${WEBEN?'':`<h3>${t('language')}</h3>`}<div class="chips" style="padding-top:0${WEBEN?';display:none':''}">${['en','fr','ar'].map(o=>`<button class="chip ${st.lang===o?'on':''}" data-lang="${o}">${LN[o]}</button>`).join('')}</div>`);
 if(P==='activity')return subp(t('usage'),`<div class="stats"><div><b>${fmtT(tot)}</b><span class="m">${t('time_w')}</span></div><div><b>${28+st.sc}</b><span class="m">${t('searches')}</span></div><div><b>${23+st.opens}</b><span class="m">${t('opens')}</span></div><div><b>${st.favs.size}</b><span class="m">${t('favs')}</span></div></div><h3>${t('min_day')}</h3><div class="pc">${barsSvg(wk())}</div><h3>${t('recent_s')}</h3>${st.hist.length?st.hist.map(h=>`<button class="li" data-pq="${esc(h)}"><span>${esc(h)}</span><span class="m">${CHEV}</span></button>`).join(''):`<p class="m">${t('no_hist')}</p>`}<h3>${t('recent_o')}</h3>${st.recent.length?st.recent.map(id=>card({s:sv(id)})).join(''):`<p class="m">${t('no_hist')}</p>`}<button class="btn2" data-clear>${t('clear')}</button><p class="m" style="margin-top:12px">${t('demo')}</p>`);
 if(P==='help')return subp(t('help'),`<h3>${t('faq')}</h3>${[1,2,3,4].map((n,i)=>`<button class="li" data-faq="${i}" style="flex-direction:column;gap:8px"><span class="row" style="width:100%"><span style="color:var(--t1)">${t('q'+n)}</span>${CHEV}</span>${st.faq===i?`<span class="m" style="line-height:1.55;text-align:start">${t('a'+n)}</span>`:''}</button>`).join('')}<h3>${t('contact')}</h3><p class="m" dir="ltr" style="text-align:start">support@yavel.example</p><h3>${t('report')}</h3><textarea class="in" id="rp_txt" placeholder="${t('report_ph')}">${esc(st.rtxt)}</textarea><button class="btn2" data-report>${t('send')}</button>${note(st.ok.report,t('thanks'))}<h3>${t('about_app')}</h3><div class="li"><span>${t('version')}</span><span class="m" dir="ltr">Yavel ${WEB?'web':'mobile'} v4 · 2026-10-26</span></div><div class="li"><span>${t('icons')}</span><span class="m" dir="ltr">Ionicons, MIT</span></div>`);
 return `<h1>${t('settings_t')}</h1><input class="in" id="sq" placeholder="${t('set_search')}" value="${esc(st.sq)}" autocomplete="off">
 <div class="row" style="justify-content:flex-start;gap:14px;margin:18px 0 6px"><span class="av" style="width:60px;height:60px;font-size:20px">${ini(U.name)}</span><div style="flex:1;min-width:0"><b style="color:var(--t1);font-size:17px">${esc(U.name)}</b><div class="m" dir="ltr" style="text-align:start">@${esc(U.user)}</div></div><button class="tg" data-sp="profile">${t('edit_prof')}</button></div>
 ${isPro()?`<div class="tl c4"><button data-tab="studio"><b>${S.filter(x=>x.own).length}</b>${XT('my_s')}</button><button data-newadd><b>+</b>${t('tile_add')}</button><button data-sp="activity"><b>${fmtT(tot)}</b>${t('tile_act')}</button><button data-tab="fav"><b>${favList().length}</b>${t('fav_t')}</button></div>`:`<div class="tl c3"><button data-tab="fav"><b>${favList().length}</b>${t('fav_t')}</button><button data-sp="activity"><b>${fmtT(tot)}</b>${t('tile_act')}</button><button data-tab="notif"><b>${st.nt.filter(q=>!q.r).length}</b>${t('notif_t')}</button></div>`}
 <div id="setlist">${setlist()}</div><button class="btn2" data-go="login" style="margin-top:18px">${t('signout')}</button>${st.studio.msg&&!st.studio.pg?`<p class="m" style="text-align:center;color:var(--t1);margin-top:10px">${esc(st.studio.msg)}</p>`:''}<button class="m" data-vtap style="display:block;margin:14px auto 0;text-align:center">Yavel ${WEB?'web':'mobile'} v4 · 2026-10-26</button>`}

export function admin(){const a=act(),pn=S.filter(x=>x.pend);return `<button class="m" data-back style="padding:4px 0">${t('back')}</button><h1>Service Registry</h1><p class="m">${t('demo')}, ${t('first12')} ${S.length}</p>
 <h3>${t('m_pend')}</h3>${pn.length?pn.map(x=>`<div class="li"><span>${x.n}<br><span class="m">${cn(x.c)}, ${x.u}</span></span><span class="row" style="gap:8px"><button class="tg on" data-approve="${x.id}">${t('approve')}</button><button class="tg" data-reject="${x.id}">${t('reject')}</button></span></div>`).join(''):`<p class="m">${t('ad_none')}</p>`}
 <div class="stats"><div><b>${a.length}</b><span class="m">${t('st1')}</span></div><div><b>3 284</b><span class="m">${t('st2')}</span></div><div><b>${896+st.opens}</b><span class="m">${t('st3')}</span></div><div><b>${a.filter(s=>s.sp).length}</b><span class="m">${t('st4')}</span></div></div>
 ${S.slice(0,12).map(s=>`<div class="li"><span>${s.n}<br><span class="m">${cn(s.c)}, ${t('rating')} ${s.r}</span></span><button class="tg ${s.a?'on':''}" data-tog="${s.id}">${s.a?t('act'):t('dis')}</button></div>`).join('')}`}
