// features/ai.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {render} from '../app/shell.js';
import {createServerSample} from '../core/ai-client.js';
import {esc} from '../core/dom.js';
import {XT, tt} from '../core/i18n.js';
import {st} from '../core/market.js';
import {R} from '../core/runtime.js';
import {cat} from '../core/state.js';
import {ACD} from '../data/catalog.js';
import {fsOf, itemsOf} from './builder.js';
import {selModeOf} from './service.js';

R.AIS=undefined;

export async function aiSample(){if(R.AIS!==undefined)return R.AIS;try{R.AIS=(window.claude&&window.claude.use)?await window.claude.use('sample'):await createServerSample()}catch(e){R.AIS=null}return R.AIS||null}

setTimeout(()=>{aiSample().then(()=>{if(st.tab==='add'&&st.add&&!st.add.done)render()})},0);

export const aiLang=()=>({en:'English',fr:'French',ar:'Arabic'}[st.lang]||'English');

export const aiErr=e=>{const c=e&&e.code;return XT(c==='not_granted'?'ai_ng':c==='rate_limited'?'ai_rl':(c==='aborted'||c==='cancelled')?'ai_ab':'ai_fail')};

export async function aiDesc(){const a=st.add,sm=await aiSample();if(!sm)return;a.aib='desc';a.aie='';render();try{const its=itemsOf(a).slice(0,5).map(x=>x[0]).join(', '),r=await sm(`Rewrite the description of a local business listing in ${aiLang()}. At most 2 sentences and 220 characters, factual and friendly, no emojis, no hype. Do not invent facts and keep every concrete detail already present. Business: ${a.name||'n/a'} (${tt(cat(a.cat).n)}). Items: ${its||'n/a'}. Current description: ${a.desc||'(empty: write a neutral one from the data above)'}\nReturn only the text.`,{modelTier:'quick',cache:false});a.desc=String(r.text||'').trim().replace(/^["'\u00ab\u201c]+|["'\u00bb\u201d]+$/g,'').slice(0,300)||a.desc}catch(e){a.aie=aiErr(e)}a.aib='';render()}

export async function aiCheck(){const a=st.add,sm=await aiSample();if(!sm)return;a.aib='chk';a.aie='';a.aitips=null;render();try{const on=a.acx?a.ac:Object.fromEntries((ACD[a.cat]||[]).map(k=>[k,1])),snap=JSON.stringify({name:a.name,category:a.cat,description:a.desc,hours:a.hrs,address:a.addr,phone:!!a.phone,email:!!a.mail,website:!!a.url,items:itemsOf(a).map(x=>({n:x[0],p:x[1],d:!!x[2]})),actions:Object.keys(on).filter(k=>on[k]),selection:selModeOf(a),rules:fsOf(a)}),o=await sm.json(`You review a local-service listing draft before publication on Yavel. Reply in ${aiLang()} with a JSON array of at most 4 short, concrete, actionable tips (each under 110 characters) that would make the listing more complete or easier to book. No praise. Draft: ${snap}`,{modelTier:'quick',cache:false});a.aitips=(Array.isArray(o)?o:[]).filter(x=>typeof x==='string').slice(0,4).map(x=>x.slice(0,140))}catch(e){a.aie=aiErr(e)}a.aib='';render()}

export function aiReview(){const a=st.add;if(!R.AIS)return '';return `<div class="pc" style="margin-top:12px"><h3 style="margin-top:0">${XT('ai_tips')}</h3><button class="btn2" data-aichk style="width:auto;margin:0" ${a.aib==='chk'?'disabled aria-busy="true"':''}>${a.aib==='chk'?XT('ai_run'):XT('ai_chk')}</button>${a.aie?`<p class="m" role="alert" style="color:var(--ac)">${a.aie}</p>`:''}${(a.aitips||[]).length?`<ul style="margin:10px 0 0;padding-inline-start:18px">${a.aitips.map(x=>`<li class="m" style="color:var(--t1);margin-top:4px">${esc(x)}</li>`).join('')}</ul>`:''}</div>`}
