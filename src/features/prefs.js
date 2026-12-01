// features/prefs.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {t} from '../core/i18n.js';
import {st} from '../core/market.js';
import {R} from '../core/runtime.js';

export function applyTheme(){document.documentElement.setAttribute('data-theme',st.theme);try{localStorage.setItem('yavel-theme',st.theme)}catch(e){}}

export function applyLang(){R.tw={i:0,n:Array.from(t('search_ph')).length,mode:'hold',wait:22};const r=document.documentElement;r.setAttribute('lang',st.lang);r.setAttribute('dir',st.lang==='ar'?'rtl':'ltr');try{localStorage.setItem('yavel-lang',st.lang)}catch(e){}}
