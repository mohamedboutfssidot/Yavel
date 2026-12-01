// features/router.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {WEB} from '../core/config.js';
import {tt} from '../core/i18n.js';
import {st} from '../core/market.js';
import {R} from '../core/runtime.js';
import {LSget, cat, isPro, sv} from '../core/state.js';
import {sess} from './auth.js';

export const SPL=['home','search','cats','fav','notif','rec'];

export const isWide=()=>WEB&&window.innerWidth>=1360;

export const isDesk=()=>WEB&&window.innerWidth>=1100;

export const bpOf=()=>window.innerWidth>=1360?3:window.innerWidth>=1100?2:window.innerWidth>=700?1:0;

export const SPLIT=()=>WEB&&st.scr==='app'&&isWide()&&!!st.detail&&!st.admin&&SPL.includes(st.tab);

R.curRoute='';

R.lastBp=-1;

R.rzT=null;

export const RT={home:'Home',fav:'Favorites',cats:'Categories',notif:'Notifications',settings:'Settings',search:'Search',studio:'Studio',partner:'Partner dashboard',add:'Add a service',rec:'Recommended',sponsor:'Sponsorship',demo:'Demo tools'};

export function routeOf(){if(!WEB)return null;if(st.scr==='landing')return '';if(st.scr==='auth')return 'auth/'+st.auth.mode;if(st.scr!=='app')return null;
 if(st.admin)return 'admin';if(st.detail)return 'service/'+st.detail;if(st.tab==='cats'&&st.cc)return 'category/'+st.cc;
 if(st.tab==='search')return 'search'+(st.q.trim()?'?q='+encodeURIComponent(st.q.trim()):'');if(st.tab==='settings'&&st.sp)return 'settings/'+st.sp;if(st.tab==='studio'&&st.ps.sec!=='overview')return 'studio/'+st.ps.sec;return st.tab}

export function titleOf(){const r=routeOf();if(r===null)return document.title;if(r==='')return 'Yavel | One access to all your services';if(r.startsWith('auth'))return (st.auth.mode==='reg'?'Create account':'Log in')+' | Yavel';
 const x=st.detail&&sv(st.detail);if(x)return x.n.replace(/&amp;/g,'&').replace(/&quot;/g,'"')+' | Yavel';if(st.tab==='cats'&&st.cc)return tt(cat(st.cc).n)+' | Yavel';return (RT[st.tab]||'Yavel')+' | Yavel'}

export function webMeta(){if(!WEB)return;const r=routeOf();if(r===null)return;document.title=titleOf();if(r!==R.curRoute){R.curRoute=r;try{history.pushState(null,'','#/'+r)}catch(e){}}}

export function applyRoute(h){if(!WEB)return;const hh=String(h||'').replace(/^#?\/?/,''),sp=hh.split('?'),p=sp[0].split('/'),qs=sp[1];
 if(hh===''){if(st.scr==='auth'||st.scr==='app')st.scr='landing';return}
 if(p[0]==='auth'){if(st.scr!=='app'){st.scr='auth';st.auth=Object.assign({},st.auth,{mode:p[1]==='reg'?'reg':'login',err:{},msg:''})}return}
 if(st.scr!=='app'){if(sess()&&LSget('yavel-onb')==='1')st.scr='app';else return}
 st.detail=null;st.admin=false;st.cc=null;st.sp=null;
 if(p[0]==='service'&&sv(+p[1])){st.detail=+p[1];return}
 if(p[0]==='category'){st.tab='cats';st.cc=p[1];return}
 if(p[0]==='search'){st.tab='search';st.q=qs&&qs.indexOf('q=')===0?decodeURIComponent(qs.slice(2)):'';return}
 if(!isPro()&&['studio','partner','add','sponsor','demo'].includes(p[0]))return;if(p[0]==='settings'){st.tab='settings';st.sp=p[1]||null;return}
 if(p[0]==='studio'){st.tab='studio';st.ps.sec=p[1]||'overview';st.ps.pg=null;return}
 if(['home','fav','cats','notif','partner','add','rec','sponsor','demo'].includes(p[0]))st.tab=p[0]}
