// core/dom.js — extracted from the single-file prototype. See docs/ARCHITECTURE.md
import {YCC} from './market.js';

export const $=id=>document.getElementById(id);

export const hs=(a,b,c)=>{let h=(Math.imul(a+1,374761393)^Math.imul(b+1,668265263)^Math.imul(c+1,2147483647))>>>0;h=Math.imul(h^(h>>>15),2246822519)>>>0;h=Math.imul(h^(h>>>13),3266489917)>>>0;return (h^(h>>>16))>>>0};

export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

export const fmtN=n=>Math.round(n).toLocaleString('en-US');

export const esc=x=>String(x).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

export const fmtT=m=>Math.floor(m/60)+' h '+String(m%60).padStart(2,'0');

export const dataBlob=u=>{const p=u.split(','),m=(p[0].match(/:(.*?);/)||[])[1]||'image/jpeg',b=atob(p[1]),n=b.length,a=new Uint8Array(n);for(let i=0;i<n;i++)a[i]=b.charCodeAt(i);return new Blob([a],{type:m})};

export function dial(num){const raw=String(num||''),d=raw.replace(/[^\d]/g,'');if(!d)return '';if(/^\s*\+/.test(raw))return d;if(YCC.cur==='us')return d.length===10?'1'+d:d;return d.startsWith('00')?d.slice(2):d.startsWith('0')?'212'+d.slice(1):d}

export const unx=x=>String(x==null?'':x).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&');

export const tmin=s=>{const p=String(s).split(':');return +p[0]*60+ +p[1]};

export const tfmt=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');

export const fmtDur=m=>m<60?m+' min':(m%60?Math.floor(m/60)+' h '+m%60:Math.floor(m/60)+' h');

export const shrink=(f,mx)=>new Promise((res,rej)=>{if(!/^image\//.test(f.type))return rej();const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,mx/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.78))};im.onerror=rej;im.src=r.result};r.onerror=rej;r.readAsDataURL(f)});

export const phPH=()=>YCC.cur==='us'?'+1 415 555 0100':'+212 6 12 34 56 78';
