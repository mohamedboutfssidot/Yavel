// main.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import './styles/index.css';
import './assets/photos.js';
import './app/events.js';
import './features/rotator.js';
import './core/dom.js';
import './core/state.js';
import './features/generator.js';
import './data/catalog.js';
import './features/admin.js';
import './features/analytics.js';
import './features/auth.js';
import './features/landing.js';
import './features/prefs.js';
import './features/builder.js';
import './app/shell.js';
import './features/sponsor.js';
import './features/service.js';
import './features/notifications.js';
import './features/ai.js';
import './features/partner.js';
import './features/ask.js';
import './features/flow.js';
import './features/global-search.js';
import './features/search.js';
import './features/favorites.js';
import './features/settings.js';
import './features/a11y.js';
import './features/cards.js';
import './features/home.js';
import './features/onboarding.js';
import './features/ranking.js';
import './features/router.js';
import './features/world.js';
import './core/icons.js';
import './i18n/content.js';
import './debug.js';
import {loadUser} from './core/persist.js';
import {navBuild, render} from './app/shell.js';
import {WEB, WEBEN} from './core/config.js';
import {$} from './core/dom.js';
import {st} from './core/market.js';
import {R} from './core/runtime.js';
import {LSget} from './core/state.js';
import {applyUnread, generate, loadCfg, rebuildFavs} from './features/generator.js';
import {gsKey} from './features/global-search.js';
import {lpScroll} from './features/landing.js';
import {applyLang, applyTheme} from './features/prefs.js';
import {rcEnd, rcSync, rcUser, twTick} from './features/rotator.js';
import {SPLIT, applyRoute, bpOf} from './features/router.js';

try{const th=localStorage.getItem('yavel-theme');if(th==='dark'||th==='light')st.theme=th}catch(e){}

setInterval(twTick,45);

['pointerdown','touchstart'].forEach(ev=>document.addEventListener(ev,e=>{if(e.target&&e.target.closest&&e.target.closest('#rcar'))rcUser()},{passive:true,capture:true}));

document.addEventListener('wheel',e=>{if(e.target&&e.target.closest&&e.target.closest('#rcar')){rcUser();rcEnd()}},{passive:true,capture:true});

['pointerup','touchend','pointercancel','mouseleave'].forEach(ev=>document.addEventListener(ev,e=>{if(e.target&&e.target.closest&&e.target.closest('#rcar'))rcEnd()},{passive:true,capture:true}));

document.addEventListener('scroll',e=>{if(e.target&&e.target.id==='rcar')rcSync()},true);

st.studio.on=LSget('yavel-studio')==='1';

st.auth={mode:'login',err:{},name:'',email:'',pwd:'',msg:'',show:0};

loadCfg();

generate(R.CFG);

rebuildFavs(R.CFG.favs);

applyUnread(R.CFG.unread);

navBuild();

$('v').addEventListener('scroll',()=>$('top').classList.toggle('sc',$('v').scrollTop>4));

if(WEB){document.body.classList.add('web');st.scr='landing';if(WEBEN)st.lang='en';if(location.hash.length>2)applyRoute(location.hash)}

if(WEB){window.addEventListener('popstate',()=>{R.curRoute=location.hash.replace(/^#\/?/,'');applyRoute(location.hash);render()});
 window.addEventListener('resize',()=>{clearTimeout(R.rzT);R.rzT=setTimeout(()=>{const b=bpOf();if(b!==R.lastBp){R.lastBp=b;render()}},140)});R.lastBp=bpOf();
 document.addEventListener('keydown',e=>{if(e.target&&e.target.id==='gs'){gsKey(e);return}if(st.scr!=='app')return;const tg=e.target,typing=tg&&(/INPUT|TEXTAREA|SELECT/.test(tg.tagName)||tg.isContentEditable);
  if(e.key==='/'&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();const g=$('gs');if(g&&window.innerWidth>=700)g.focus();else{st.tab='search';st.q='';st.detail=null;render();const q=$('q');if(q)q.focus()}}
  else if(e.key==='Escape'){const sh=$('sheet');if(sh&&sh.classList.contains('on')){sh.classList.remove('on');return}if(st.detail&&SPLIT()){st.detail=null;render();return}const gd=$('gsd');if(gd)gd.hidden=true}});
 document.addEventListener('mousedown',e=>{if(e.target.closest&&e.target.closest('#gsd'))e.preventDefault()});
 document.addEventListener('click',e=>{if(!(e.target.closest&&e.target.closest('.gsw'))){const b=$('gsd');if(b)b.hidden=true}},true)}

$('land').addEventListener('scroll',lpScroll);

applyTheme();

applyLang();

loadUser();

render();

setTimeout(()=>{if(st.scr==='splash'){st.scr='lang';render()}},1800);
