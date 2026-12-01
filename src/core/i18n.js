// Translations. Dictionaries live in src/i18n/{en,fr,ar}.json ("ui" = interface keys, "x" = extended keys).
// A market can override a few strings with its `strings` export.
import {D3,D1} from './d3.js';
import {MK,st} from './market.js';
import en from '../i18n/en.json';
import fr from '../i18n/fr.json';
import ar from '../i18n/ar.json';

const dicts={en,fr,ar};
export const L={en:{},fr:{},ar:{}};
export const XL={};
for(const lg of ['en','fr','ar']){
  Object.assign(L[lg],dicts[lg].ui);
  const o=MK.strings&&MK.strings[lg];
  if(o&&o.ui)Object.assign(L[lg],o.ui);
  for(const [k,v] of Object.entries(dicts[lg].x)){(XL[k]=XL[k]||{})[lg]=v}
}

export const t=k=>(L[st.lang]&&L[st.lang][k])||L.en[k]||k;
export const tt=o=>o[st.lang]||o.en;
export const XT=k=>tt(XL[k]);
export {D3,D1};
