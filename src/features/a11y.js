// features/a11y.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {$} from '../core/dom.js';
import {XT, t} from '../core/i18n.js';
import {st} from '../core/market.js';
import {R} from '../core/runtime.js';
import {flClose} from './flow.js';

export function a11y(){
document.querySelectorAll('input:not([type=hidden]):not([type=file]),textarea,select').forEach(e=>{if(e.getAttribute('aria-label')||e.getAttribute('aria-labelledby'))return;const id=e.id;if(id&&document.querySelector('label[for="'+id+'"]'))return;const wl=e.closest('label');if(wl&&wl.textContent.trim())return;let lab=null,n=e.previousElementSibling;while(n&&!lab){if(n.tagName==='LABEL'||(n.classList&&n.classList.contains('m')&&n.textContent.trim()))lab=n;n=n.previousElementSibling}if(!lab&&e.parentElement){const pl=e.parentElement.querySelector('label');if(pl&&pl.textContent.trim())lab=pl}const txt=(lab&&lab.textContent.trim())||e.getAttribute('placeholder')||e.getAttribute('title')||({email:'Email',password:'Password',search:'Search',tel:'Phone'}[e.type])||e.name||'';if(txt)e.setAttribute('aria-label',txt)});
document.querySelectorAll('button,[role=button]').forEach(b=>{const lb=b.getAttribute('aria-label');const vis=(b.innerText||'').replace(/\s+/g,' ').trim();
if(!lb&&!vis&&!b.getAttribute('title')&&!b.getAttribute('aria-labelledby')){const d=b.dataset;let nm='';if(d.apic!==undefined)nm=(t('f_pic')||'Style')+' '+(+d.apic+1);else if(d.pdel!==undefined||d.pfdel!==undefined)nm=XT('ph_del');else if(d.dclose!==undefined)nm=t('close');else{const im=b.querySelector('img');nm=im?im.alt:''}if(nm)b.setAttribute('aria-label',nm)}
else if(lb&&vis&&!lb.toLowerCase().includes(vis.toLowerCase())){if(vis.toLowerCase().includes(lb.toLowerCase()))b.removeAttribute('aria-label');else b.setAttribute('aria-label',lb+': '+vis)}});
document.querySelectorAll('.gal,.rcar,[class*=\"strip\"]').forEach(e=>{if(e.hasAttribute('tabindex'))return;const o=getComputedStyle(e).overflowX;if((o==='auto'||o==='scroll')&&!e.querySelector('button,a[href],input,select,textarea,[tabindex]')){e.tabIndex=0;e.setAttribute('role','group');e.setAttribute('aria-label',e.classList.contains('gal')?(XT('ph_t')||'Photos'):'Scrollable')}})}

(function(){let q=0;new MutationObserver(()=>{if(!q){q=1;requestAnimationFrame(()=>{q=0;a11y()})}}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const fsh=$('fsheet');if(R.FL&&fsh&&fsh.classList.contains('on')){e.preventDefault();e.stopImmediatePropagation();flClose();return}const shw=$('sheet');if(shw&&shw.classList.contains('on')){const cb=shw.querySelector('[data-close]');if(cb){e.preventDefault();e.stopImmediatePropagation();cb.click();setTimeout(()=>{const dz=$('dsheet');if(dz&&!shw.classList.contains('on'))dz.inert=false},0);return}}}if(e.key==='Escape'&&st.scr==='app'&&st.detail!=null){const c=document.querySelector('#dsheet .dsx')||document.querySelector('#dp [data-dclose]')||document.querySelector('[data-dclose]');if(c){e.preventDefault();c.click()}}},true);a11y()})();
