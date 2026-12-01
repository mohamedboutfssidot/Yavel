// features/global-search.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {WEB} from '../core/config.js';
import {$, esc} from '../core/dom.js';
import {t, tt} from '../core/i18n.js';
import {SRCH, ic} from '../core/icons.js';
import {st} from '../core/market.js';
import {R} from '../core/runtime.js';
import {cn} from '../core/state.js';
import {C} from '../data/catalog.js';
import {artS, mono, stars} from './cards.js';
import {rank} from './ranking.js';
import {CI} from './search.js';

R.gsI=-1;

export function gsHTML(){return WEB?`<div class="gsw"><span class="gsi">${SRCH}</span><input id="gs" class="gsin" placeholder="${t('gs_ph')}" autocomplete="off" aria-label="${t('search_t')}" role="combobox" aria-expanded="false" aria-controls="gsd"><kbd class="gsk">/</kbd><div id="gsd" class="gsd" role="listbox" hidden></div></div>`:''}

export function gsRender(q){const box=$('gsd'),inp=$('gs');if(!box||!inp)return;q=q.trim();if(!q){box.hidden=true;inp.setAttribute('aria-expanded','false');return}
 const rs=rank(q).slice(0,6),cs=C.filter(c=>tt(c.n).toLowerCase().includes(q.toLowerCase())).slice(0,2);R.gsI=-1;
 box.innerHTML=cs.map(c=>`<button class="gsr" role="option" data-gocat="${c.id}"><span class="gsb">${ic(CI[c.id]+'-outline',18)}</span><span><b>${tt(c.n)}</b><span class="m">${t('gs_cat')}</span></span></button>`).join('')+rs.map(x=>`<button class="gsr" role="option" data-open="${x.s.id}"><span class="a gsa">${artS(x.s)}${mono(x.s)}</span><span style="flex:1;min-width:0"><b>${x.s.n}</b><span class="m">${cn(x.s.c)}${st.sw.loc?', '+x.s.d+' '+t('km'):''}</span></span><span>${stars(x.s.r)}</span></button>`).join('')+`<button class="gsr gsall" role="option" data-gsall="${esc(q)}"><span class="gsb">${SRCH}</span><span><b>${t('gs_all')} “${esc(q)}”</b></span></button>`;
 box.hidden=false;inp.setAttribute('aria-expanded','true')}

export function gsKey(e){const box=$('gsd');if(!box)return;const items=[...box.querySelectorAll('.gsr')];
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!items.length||box.hidden)return;e.preventDefault();R.gsI=(R.gsI+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;items.forEach((b,i)=>b.classList.toggle('act',i===R.gsI));items[R.gsI].scrollIntoView&&items[R.gsI].scrollIntoView({block:'nearest'})}
 else if(e.key==='Enter'){e.preventDefault();const tgt=R.gsI>=0?items[R.gsI]:box.querySelector('.gsall');if(tgt)tgt.click()}
 else if(e.key==='Escape'){e.target.value='';box.hidden=true;e.target.blur()}}
